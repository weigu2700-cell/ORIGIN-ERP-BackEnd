package org.smart.erp.common.batch;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.smart.erp.common.exception.BusinessException;
import org.smart.erp.common.result.Result;
import org.smart.erp.inventory.service.FinishWarehousingService;
import org.smart.erp.production.service.ProductionOrderService;
import org.smart.erp.production.service.ProductionPickingService;
import org.smart.erp.production.service.ProductionReportService;
import org.smart.erp.purchase.service.PurchaseInStockService;
import org.smart.erp.purchase.service.PurchaseOrderService;
import org.smart.erp.sales.service.SalesDeliveryService;
import org.smart.erp.sales.service.SalesOrderService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.function.Consumer;

/** 批量执行已有业务动作；每个单据独立事务，避免部分失败时误报整体成功。 */
@RestController
@RequestMapping("/workflow/batch")
@RequiredArgsConstructor
@Slf4j
public class BatchWorkflowController {
    private final PurchaseOrderService purchaseOrders;
    private final PurchaseInStockService purchaseStocks;
    private final ProductionOrderService productionOrders;
    private final ProductionPickingService pickings;
    private final ProductionReportService reports;
    private final FinishWarehousingService finishStocks;
    private final SalesDeliveryService deliveries;
    private final SalesOrderService salesOrders;
    private final PlatformTransactionManager transactionManager;

    public record Request(@NotEmpty @Size(max = 100) List<@NotNull Long> ids) {}
    public record Failure(String id, String reason) {}
    public record Response(List<String> succeeded, List<Failure> failed) {}

    @PostMapping("/{domain}/{action}")
    public Result<Response> execute(@PathVariable String domain, @PathVariable String action,
                                    @Valid @RequestBody Request request) {
        Consumer<Long> operation = operation(domain, action);
        List<String> succeeded = new ArrayList<>();
        List<Failure> failed = new ArrayList<>();
        TransactionTemplate tx = new TransactionTemplate(transactionManager);
        tx.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        for (Long id : new LinkedHashSet<>(request.ids())) {
            try {
                tx.executeWithoutResult(status -> operation.accept(id));
                succeeded.add(id.toString());
            } catch (AccessDeniedException denied) {
                throw denied;
            } catch (BusinessException e) {
                failed.add(new Failure(id.toString(), e.getMessage()));
            } catch (RuntimeException e) {
                log.error("批量业务操作失败 domain={} action={} id={}", domain, action, id, e);
                failed.add(new Failure(id.toString(), "操作失败，请稍后重试或联系管理员"));
            }
        }
        return Result.success(new Response(succeeded, failed));
    }

    private Consumer<Long> operation(String domain, String action) {
        return switch (domain + "/" + action) {
            case "purchase-order/approve" -> purchaseOrders::approvePurchaseOrder;
            case "purchase-order/ship" -> purchaseOrders::shipPurchaseOrder;
            case "purchase-order/receive" -> purchaseOrders::receivePurchaseOrder;
            case "purchase-order/close" -> purchaseOrders::closePurchaseOrder;
            case "purchase-stock/approve" -> purchaseStocks::approvePurchaseInStock;
            case "production-order/release" -> productionOrders::releaseProductionOrder;
            case "production-order/start" -> productionOrders::startProductionOrder;
            case "production-order/complete" -> productionOrders::completeProductionOrder;
            case "production-order/cancel" -> productionOrders::cancelProductionOrder;
            case "production-picking/approve" -> pickings::approvePicking;
            case "production-picking/confirm" -> pickings::confirmPicking;
            case "production-report/approve" -> reports::approveProductionReport;
            case "production-report/finish" -> reports::finishProductionReport;
            case "production-report/reject" -> reports::rejectProductionReport;
            case "production-report/cancel" -> reports::cancelProductionReport;
            case "finish-stock/approve" -> finishStocks::approveFinishWarehousing;
            case "finish-stock/warehouse" -> finishStocks::warehouseFinishWarehousing;
            case "finish-stock/cancel" -> finishStocks::cancelFinishWarehousing;
            case "sales-delivery/confirm" -> deliveries::confirmSalesDeliveryById;
            case "sales-delivery/complete" -> deliveries::completeSalesDeliveryById;
            case "sales-delivery/cancel" -> deliveries::cancelSalesDeliveryById;
            case "sales-order/confirm" -> id -> salesOrders.confirmSalesOrderById(id, null);
            case "sales-order/cancel" -> id -> salesOrders.cancelSalesOrderById(id, null);
            default -> throw new BusinessException(400, "不支持的批量业务操作");
        };
    }
}
