import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Modality } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.resolve(__dirname, '..', '四階段腳本.md');
const OUTPUT_DIR = path.resolve(__dirname, 'output');

/**
 * Load simple key=value pairs from .env if present (without extra dependencies).
 */
function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

/**
 * Parse command-line arguments.
 */
function parseArgs(argv) {
  const args = {
    dryRun: false,
    force: false,
    keepWav: false,
    only: null,
    delayMs: 1500,
    model: process.env.TTS_MODEL || 'gemini-3.8-flash-tts',
    voice: process.env.VOICE_NAME || 'Kore',
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--force') args.force = true;
    else if (arg === '--keep-wav') args.keepWav = true;
    else if (arg === '--only' && argv[i + 1]) {
      args.only = new Set(
        argv[++i]
          .split(',')
          .map((s) => Number.parseInt(s.trim(), 10))
          .filter((n) => !Number.isNaN(n))
      );
    } else if (arg === '--delay' && argv[i + 1]) {
      args.delayMs = Number.parseInt(argv[++i], 10) || 1500;
    } else if (arg === '--model' && argv[i + 1]) {
      args.model = argv[++i];
    } else if (arg === '--voice' && argv[i + 1]) {
      args.voice = argv[++i];
    }
  }
  return args;
}

/**
 * Clean Markdown syntax from narration text for natural TTS reading.
 */
function cleanNarrationText(rawBlock) {
  return rawBlock
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*>\s?/, ''))
    .join('\n')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Extract all narration segments from 四階段腳本.md.
 */
function parseScript(markdownText) {
  const lines = markdownText.split(/\r?\n/);
  const segments = [];
  let currentChapter = 'intro';
  let currentChapterTitle = '';
  let currentType = 'screen';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Match chapter heading e.g. "### 00:00｜Ch 1：..." or "### 29:15｜全片結尾：..."
    const chapMatch = line.match(/^###\s+(.*)$/);
    if (chapMatch) {
      currentChapterTitle = chapMatch[1].trim();
      const chNumMatch = currentChapterTitle.match(/Ch\s*(\d+)/i);
      currentChapter = chNumMatch ? `ch${chNumMatch[1].padStart(2, '0')}` : 'outro';
      continue;
    }

    if (line.includes('* **【動畫插播】**')) {
      currentType = 'anim';
      continue;
    }
    if (line.includes('* **【實機畫面】**')) {
      currentType = 'screen';
      continue;
    }

    if (/^\s*\*\s+\*\*旁白\*\*：/.test(line)) {
      const quoteLines = [];
      let j = i + 1;
      while (j < lines.length && /^\s*>/.test(lines[j])) {
        quoteLines.push(lines[j]);
        j++;
      }
      i = j - 1;

      const text = cleanNarrationText(quoteLines.join('\n'));
      if (!text) continue;

      const index = segments.length + 1;
      const prefix = String(index).padStart(2, '0');
      const fileBase = `${prefix}_${currentChapter}_${currentType}`;

      segments.push({
        index,
        chapter: currentChapter,
        chapterTitle: currentChapterTitle,
        type: currentType,
        fileBase,
        charCount: text.length,
        text,
      });
    }
  }

  return segments;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Call Vertex AI Gemini TTS with exponential backoff retry on transient errors.
 */
async function synthesizeWithRetry(ai, { model, voice, text }, maxRetries = 4) {
  let attempt = 0;
  while (true) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: text,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voice,
              },
            },
          },
        },
      });

      const parts = response?.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          return {
            buffer: Buffer.from(part.inlineData.data, 'base64'),
            mimeType: part.inlineData.mimeType || 'audio/wav',
          };
        }
      }
      throw new Error('Vertex AI response did not contain inline audio data.');
    } catch (err) {
      attempt++;
      const status = err?.status || err?.code;
      const retryable = status === 429 || (status >= 500 && status < 600) || /RESOURCE_EXHAUSTED|UNAVAILABLE/i.test(String(err));
      if (!retryable || attempt > maxRetries) {
        throw err;
      }
      const backoff = Math.min(30000, 2000 * 2 ** (attempt - 1));
      console.warn(`  [Retry ${attempt}/${maxRetries}] API error (${status || err.message}), waiting ${backoff}ms...`);
      await sleep(backoff);
    }
  }
}

/**
 * Convert WAV (or raw 24kHz s16le PCM) buffer to MP3 via ffmpeg.
 */
function convertToMp3(audioBuffer, mimeType, wavPath, mp3Path, keepWav) {
  fs.writeFileSync(wavPath, audioBuffer);

  // Vertex AI unary generateContent returns audio/wav; if raw PCM is returned, supply format flags.
  const isRawPcm = /audio\/l16|audio\/pcm/i.test(mimeType);
  const ffmpegArgs = isRawPcm
    ? ['-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', wavPath, '-codec:a', 'libmp3lame', '-b:a', '192k', mp3Path]
    : ['-y', '-i', wavPath, '-codec:a', 'libmp3lame', '-b:a', '192k', mp3Path];

  execFileSync('ffmpeg', ffmpegArgs, { stdio: 'ignore' });

  if (!keepWav && fs.existsSync(wavPath)) {
    fs.unlinkSync(wavPath);
  }
}

async function main() {
  loadDotEnv(path.resolve(__dirname, '.env'));
  const args = parseArgs(process.argv.slice(2));

  if (!fs.existsSync(SCRIPT_PATH)) {
    throw new Error(`Script file not found: ${SCRIPT_PATH}`);
  }

  const markdown = fs.readFileSync(SCRIPT_PATH, 'utf8');
  const allSegments = parseScript(markdown);
  const targetSegments = args.only ? allSegments.filter((s) => args.only.has(s.index)) : allSegments;

  console.log(`Parsed ${allSegments.length} narration segments from 四階段腳本.md.`);
  console.log(`Target segments: ${targetSegments.length} | Model: ${args.model} | Voice: ${args.voice}`);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'manifest.json'), JSON.stringify(allSegments, null, 2), 'utf8');

  if (args.dryRun) {
    console.log('\n--- DRY RUN PREVIEW ---');
    for (const seg of targetSegments) {
      console.log(`[${String(seg.index).padStart(2, '0')}] ${seg.fileBase}.mp3 (${seg.charCount} chars) — ${seg.chapterTitle}`);
    }
    console.log(`\nManifest written to: ${path.join(OUTPUT_DIR, 'manifest.json')}`);
    return;
  }

  const project = process.env.GOOGLE_CLOUD_PROJECT;
  const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';
  if (!project || project === 'your-gcp-project-id') {
    throw new Error('Please set GOOGLE_CLOUD_PROJECT in tts/.env (or environment variables).');
  }

  const ai = new GoogleGenAI({ vertexai: true, project, location });

  let generated = 0;
  let skipped = 0;

  for (let i = 0; i < targetSegments.length; i++) {
    const seg = targetSegments[i];
    const wavPath = path.join(OUTPUT_DIR, `${seg.fileBase}.wav`);
    const mp3Path = path.join(OUTPUT_DIR, `${seg.fileBase}.mp3`);

    if (!args.force && fs.existsSync(mp3Path)) {
      console.log(`[SKIP] ${seg.fileBase}.mp3 already exists.`);
      skipped++;
      continue;
    }

    console.log(`[${i + 1}/${targetSegments.length}] Generating ${seg.fileBase}.mp3 (${seg.charCount} chars)...`);
    const { buffer, mimeType } = await synthesizeWithRetry(ai, {
      model: args.model,
      voice: args.voice,
      text: seg.text,
    });

    convertToMp3(buffer, mimeType, wavPath, mp3Path, args.keepWav);
    generated++;
    console.log(`  -> Saved ${seg.fileBase}.mp3`);

    if (i < targetSegments.length - 1 && args.delayMs > 0) {
      await sleep(args.delayMs);
    }
  }

  console.log(`\nDone! Generated: ${generated}, Skipped: ${skipped}, Output dir: ${OUTPUT_DIR}`);
}

main().catch((err) => {
  console.error('\nError:', err.message || err);
  process.exit(1);
});
