package com.xiaoqing.grouporder.model;

public record OrderItem(
    Long id,
    String memberName,
    String shopName,
    String drinkName,
    String sugar,
    String ice,
    int price,
    boolean paid
) {}
