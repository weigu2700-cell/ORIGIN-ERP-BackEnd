package org.smart.erp.eip.service;

import org.smart.erp.eip.entity.Notification;
import org.smart.erp.eip.enums.NotificationType;
import java.util.Set;

/** 只合并明确的待处理节点，不合并系统公告、异常及个人反馈。 */
public final class NotificationNodes {
    private NotificationNodes() {}
    public static final Set<String> TASKS = Set.of(
            "SALES_ORDER_PENDING_CONFIRM", "SALES_DELIVERY_PENDING_OUTBOUND",
            "PURCHASE_DEMAND_PENDING_APPROVAL", "PURCHASE_ORDER_PENDING_APPROVAL",
            "PURCHASE_IN_STOCK_PENDING_APPROVAL", "PURCHASE_IN_STOCK_PENDING_UPLOAD",
            "PRODUCTION_PICKING_READY", "PRODUCTION_REPORT_PENDING_APPROVAL",
            "FINISH_WAREHOUSING_PENDING_APPROVAL");
    // 与 TASKS 一致；固定常量，不包含外部输入。
    public static final String SQL_TASKS = "('SALES_ORDER_PENDING_CONFIRM','SALES_DELIVERY_PENDING_OUTBOUND',"
            + "'PURCHASE_DEMAND_PENDING_APPROVAL','PURCHASE_ORDER_PENDING_APPROVAL',"
            + "'PURCHASE_IN_STOCK_PENDING_APPROVAL','PURCHASE_IN_STOCK_PENDING_UPLOAD',"
            + "'PRODUCTION_PICKING_READY','PRODUCTION_REPORT_PENDING_APPROVAL',"
            + "'FINISH_WAREHOUSING_PENDING_APPROVAL')";
    public static boolean isTask(Notification n) {
        return n.getType() == NotificationType.TASK && n.getBusinessType() != null && TASKS.contains(n.getBusinessType());
    }
}
