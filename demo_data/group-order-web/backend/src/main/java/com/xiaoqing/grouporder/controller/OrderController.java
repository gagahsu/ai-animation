package com.xiaoqing.grouporder.controller;

import com.xiaoqing.grouporder.model.OrderItem;
import com.xiaoqing.grouporder.service.SplitBillService;
import java.util.List;
import java.util.Map;

public class OrderController {
    private final SplitBillService splitBillService = new SplitBillService();

    public Map<String, Integer> getSplitSummary(List<OrderItem> items) {
        return splitBillService.calculateAmountPerMember(items);
    }
}
