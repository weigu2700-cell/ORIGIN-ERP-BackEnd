package org.smart.erp.eip;

import org.junit.jupiter.api.Test;
import org.smart.erp.common.batch.BatchWorkflowController;
import org.smart.erp.common.exception.BusinessException;
import org.smart.erp.inventory.service.FinishWarehousingService;
import org.smart.erp.production.service.*;
import org.smart.erp.purchase.service.*;
import org.smart.erp.sales.service.SalesDeliveryService;
import org.smart.erp.sales.service.SalesOrderService;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.SimpleTransactionStatus;
import java.util.List;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class BatchWorkflowTests {
    @Test void reportsPerItemFailuresAndContinuesInSeparateTransactions() {
        var purchases = mock(PurchaseOrderService.class);
        var tx = mock(PlatformTransactionManager.class);
        when(tx.getTransaction(any())).thenAnswer(call -> new SimpleTransactionStatus());
        doThrow(new BusinessException(400, "单价未填写")).when(purchases).approvePurchaseOrder(2L);
        var controller = new BatchWorkflowController(purchases, mock(PurchaseInStockService.class),
                mock(ProductionOrderService.class), mock(ProductionPickingService.class), mock(ProductionReportService.class),
                mock(FinishWarehousingService.class), mock(SalesDeliveryService.class), mock(SalesOrderService.class), tx);
        var result = controller.execute("purchase-order", "approve", new BatchWorkflowController.Request(List.of(1L, 2L, 3L, 1L))).getData();
        assertThat(result.succeeded()).containsExactly("1", "3");
        assertThat(result.failed()).containsExactly(new BatchWorkflowController.Failure("2", "单价未填写"));
        verify(tx, times(2)).commit(any());
        verify(tx, times(1)).rollback(any());
        verify(purchases, times(1)).approvePurchaseOrder(1L);
        assertThatThrownBy(() -> controller.execute("purchase-order", "arbitrary-status", new BatchWorkflowController.Request(List.of(1L))))
                .isInstanceOf(BusinessException.class);
    }
}
