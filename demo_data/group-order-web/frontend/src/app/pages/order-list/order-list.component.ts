import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

export interface GroupOrderItem {
  id: number;
  memberName: string;
  shopName: string;
  drinkName: string;
  sugar: string;
  ice: string;
  price: number;
  isPaid: boolean;
}

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [TableModule, TagModule],
  templateUrl: './order-list.component.html',
  styleUrl: './order-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderListComponent {
  orders = signal<GroupOrderItem[]>([
    { id: 1, memberName: '小晴', shopName: '五十嵐', drinkName: '波霸奶茶', sugar: '微糖', ice: '少冰', price: 60, isPaid: true },
    { id: 2, memberName: '阿明', shopName: '五十嵐', drinkName: '四季春青茶', sugar: '無糖', ice: '去冰', price: 45, isPaid: true },
    { id: 3, memberName: '講師', shopName: '可不可', drinkName: '白玉歐蕾', sugar: '半糖', ice: '微冰', price: 65, isPaid: false },
  ]);

  totalAmount = computed(() =>
    this.orders().reduce((sum, item) => sum + item.price, 0)
  );
}
