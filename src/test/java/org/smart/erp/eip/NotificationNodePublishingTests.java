package org.smart.erp.eip;

import org.junit.jupiter.api.Test;
import org.smart.erp.eip.converter.NotificationConverter;
import org.smart.erp.eip.dto.NotificationBusinessRefDTO;
import org.smart.erp.eip.dto.NotificationPublishDTO;
import org.smart.erp.eip.entity.Notification;
import org.smart.erp.eip.enums.NotificationType;
import org.smart.erp.eip.event.NotificationPublishEvent;
import org.smart.erp.eip.mapper.NotificationMapper;
import org.smart.erp.eip.mapper.NotificationPublishMapper;
import org.smart.erp.eip.port.NotificationPushGateway;
import org.smart.erp.eip.service.impl.NotificationPersistenceServiceImpl;
import org.smart.erp.system.mapper.UserMapper;
import org.smart.erp.tenant.context.TenantExecutor;
import org.smart.erp.tenant.context.TenantScope;
import org.smart.erp.tenant.context.TenantWork;
import java.util.Set;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class NotificationNodePublishingTests {
    @Test void repeatedPendingNodeSendsOnlyOneUnreadNotice() {
        var publishes = mock(NotificationPublishMapper.class);
        var notifications = mock(NotificationMapper.class);
        var users = mock(UserMapper.class);
        var gateway = mock(NotificationPushGateway.class);
        var executor = mock(TenantExecutor.class);
        var tenant = mock(TenantWork.class);
        when(executor.captureTenant()).thenReturn(tenant);
        when(tenant.tenantId()).thenReturn("test");
        doAnswer(call -> { ((Runnable) call.getArgument(0)).run(); return null; }).when(tenant).run(any(Runnable.class));
        when(notifications.selectCount(any())).thenReturn(0L, 1L);
        var service = new NotificationPersistenceServiceImpl(publishes, notifications, new NotificationConverter(), gateway, executor, users);
        var first = NotificationPublishDTO.business(NotificationType.TASK, "采购订单待审批", "单据1", NotificationBusinessRefDTO.of("PURCHASE_ORDER_PENDING_APPROVAL", 1L, "PO1"), null);
        var second = NotificationPublishDTO.business(NotificationType.TASK, "采购订单待审批", "单据2", NotificationBusinessRefDTO.of("PURCHASE_ORDER_PENDING_APPROVAL", 2L, "PO2"), null);
        try (var scope = TenantScope.open("test")) {
            service.persist(new NotificationPublishEvent(this, first, "test"), Set.of(42L));
            service.persist(new NotificationPublishEvent(this, second, "test"), Set.of(42L));
        }
        var captor = org.mockito.ArgumentCaptor.forClass(Notification.class);
        verify(notifications, times(1)).insert(captor.capture());
        verify(gateway, times(1)).push(eq("test"), any(Notification.class));
        verify(publishes, times(2)).insert(any(org.smart.erp.eip.entity.NotificationPublish.class));
        assertThat(captor.getValue().getBusinessId()).isNull();
        assertThat(captor.getValue().getContent()).contains("集中处理");
    }
}
