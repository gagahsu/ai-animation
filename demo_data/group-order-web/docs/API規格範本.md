# 揪團點餐系統 API 規格範本

Base URL: `http://localhost:8080/api/v1`

## 1. 取得今日開團菜單
- `GET /groups/{groupId}/menu`
- Response `200 OK`:
```json
{
  "shopName": "五十嵐 台北信義店",
  "items": [
    { "id": 1, "name": "波霸奶茶", "size": "L", "price": 60 },
    { "id": 2, "name": "四季春青茶", "size": "L", "price": 45 }
  ]
}
```

## 2. 送出個人點餐
- `POST /groups/{groupId}/orders`
- Request Body:
```json
{
  "memberName": "小晴",
  "drinkName": "波霸奶茶",
  "size": "L",
  "sugar": "微糖",
  "ice": "少冰",
  "price": 60
}
```

## 3. 取得自動分帳明細
- `GET /groups/{groupId}/split-summary`
- 回傳每位團員應付金額、外送費均攤與已收款狀態。
