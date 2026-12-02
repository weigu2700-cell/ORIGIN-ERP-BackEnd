package org.smart.erp.production.service.impl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.smart.erp.common.exception.BusinessException;
import org.smart.erp.common.sequence.BusinessNoGenerator;
import org.smart.erp.inventory.entity.FinishWarehousing;
import org.smart.erp.inventory.mapper.FinishWarehousingMapper;
import org.smart.erp.master.mapper.MaterialMapper;
import org.smart.erp.production.entity.ProductionOrder;
import org.smart.erp.production.enums.ProductionOrderStatus;
import org.smart.erp.production.mapper.ProductionDemandMapper;
import org.smart.erp.production.mapper.ProductionOrderMapper;
import org.smart.erp.production.service.BOMInternalService;
import org.smart.erp.production.service.ProductionPickingService;
import org.smart.erp.purchase.service.PurchaseDemandInternalService;
import org.smart.erp.purchase.service.PurchaseOrderService;
import org.springframework.test.util.ReflectionTestUtils;
import java.math.BigDecimal;
import java.util.List;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductionOrderCompletionTests {
    @Mock BusinessNoGenerator numbers;
    @Mock MaterialMapper materials;
    @Mock ProductionDemandMapper demands;
    @Mock BOMInternalService bom;
    @Mock PurchaseDemandInternalService purchaseDemands;
    @Mock PurchaseOrderService purchases;
    @Mock ProductionPickingService pickings;
    @Mock FinishWarehousingMapper warehouses;
    @Mock ProductionOrderMapper orders;
    ProductionOrderServiceImpl service;
    @BeforeEach void setup() {
        service = new ProductionOrderServiceImpl(numbers, materials, demands, bom, purchaseDemands, purchases, pickings, warehouses);
        ReflectionTestUtils.setField(service, "baseMapper", orders);
    }
    @Test void cannotCompleteWithoutEnoughFinishedGoodsInStock() {
        ProductionOrder order = order();
        when(orders.selectById(1L)).thenReturn(order);
        when(warehouses.selectList(any())).thenReturn(List.of());
        assertThatThrownBy(() -> service.completeProductionOrder(1L)).isInstanceOf(BusinessException.class)
                .hasMessageContaining("累计入库数量未达到生产计划");
        verify(orders, never()).updateById(any(ProductionOrder.class));
    }
    @Test void completesAfterCumulativeWarehousingReachesPlan() {
        ProductionOrder order = order();
        FinishWarehousing first = new FinishWarehousing();
        first.setWarehousingQuantity(new BigDecimal("4"));
        FinishWarehousing second = new FinishWarehousing();
        second.setWarehousingQuantity(new BigDecimal("6"));
        when(orders.selectById(1L)).thenReturn(order);
        when(warehouses.selectList(any())).thenReturn(List.of(first, second));
        service.completeProductionOrder(1L);
        assertThat(order.getStatus()).isEqualTo(ProductionOrderStatus.COMPLETED);
        verify(orders).updateById(order);
    }
    private ProductionOrder order() {
        ProductionOrder result = new ProductionOrder();
        result.setId(1L);
        result.setStatus(ProductionOrderStatus.IN_PROGRESS);
        result.setPlannedQuantity(BigDecimal.TEN);
        return result;
    }
}
