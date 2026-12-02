package com.xiaoqing.grouporder.service;

import com.xiaoqing.grouporder.model.OrderItem;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class SplitBillService {
    public Map<String, Integer> calculateAmountPerMember(List<OrderItem> items) {
        return items.stream()
            .collect(Collectors.groupingBy(
                OrderItem::memberName,
                Collectors.summingInt(OrderItem::price)
            ));
    }
}
