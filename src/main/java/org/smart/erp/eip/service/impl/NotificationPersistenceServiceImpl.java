package org.smart.erp.eip.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.smart.erp.common.exception.BusinessException;
import org.smart.erp.eip.converter.NotificationConverter;
import org.smart.erp.eip.entity.Notification;
import org.smart.erp.eip.entity.NotificationPublish;
import org.smart.erp.eip.event.NotificationPublishEvent;
import org.smart.erp.eip.mapper.NotificationMapper;
import org.smart.erp.eip.mapper.NotificationPublishMapper;
import org.smart.erp.eip.port.NotificationPushGateway;
import org.smart.erp.eip.service.NotificationPersistenceService;
import org.smart.erp.eip.service.NotificationNodes;
import org.smart.erp.eip.enums.NotificationSourceType;
import org.smart.erp.system.entity.User;
import org.smart.erp.system.mapper.UserMapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import org.smart.erp.tenant.context.TenantExecutor;
import org.smart.erp.tenant.context.TenantWork;

/** 独立事务写入一条发布批次和该批次的全部收件箱记录。 */
@Slf4j
@Service
public class NotificationPersistenceServiceImpl implements NotificationPersistenceService {

	private final NotificationPublishMapper publishMapper;

	private final NotificationMapper notificationMapper;

	private final NotificationConverter converter;

	private final NotificationPushGateway pushGateway;
	private final TenantExecutor tenants;
	private final UserMapper userMapper;

	public NotificationPersistenceServiceImpl(NotificationPublishMapper publishMapper,
			NotificationMapper notificationMapper, NotificationConverter converter,
			NotificationPushGateway pushGateway, TenantExecutor tenants, UserMapper userMapper) {
		this.publishMapper = publishMapper;
		this.notificationMapper = notificationMapper;
		this.converter = converter;
		this.pushGateway = pushGateway;
		this.tenants = tenants;
		this.userMapper = userMapper;
	}

	@Override
	@Transactional(rollbackFor = Exception.class, propagation = Propagation.REQUIRES_NEW)
	public void persist(NotificationPublishEvent event, Set<Long> recipientIds) {
		if (!event.getTenantId().equals(org.smart.erp.tenant.context.TenantScope.required()))
			throw new org.smart.erp.tenant.TenantException(403, "通知事件与当前企业不匹配");
		if (recipientIds == null || recipientIds.isEmpty()) {
			throw new BusinessException(422, "未解析到有效通知收件人");
		}

		NotificationPublish publish = converter.toPublish(event.getPublish(), event.getRequestId());
		Set<Long> distinctRecipientIds = new LinkedHashSet<>(recipientIds);
		distinctRecipientIds.remove(null);
		publish.setRecipientCount(distinctRecipientIds.size());
		try {
			publishMapper.insert(publish);
		}
		catch (DuplicateKeyException duplicate) {
			log.debug("通知发布批次已处理，跳过重复发布，requestId={}", event.getRequestId());
			return;
		}

		List<Notification> inserted = new ArrayList<>();
		// 固定顺序锁定用户行，同一用户同一节点并发时只创建一条未读提醒。
		List<Long> sortedRecipients = distinctRecipientIds.stream().sorted().toList();
		for (Long userId : sortedRecipients) {
			Notification notification = converter.toNotification(publish, userId);
			boolean grouped = publish.getSourceType() == NotificationSourceType.BUSINESS
					&& NotificationNodes.isTask(notification);
			if (grouped) {
				userMapper.selectOne(new LambdaQueryWrapper<User>().eq(User::getId, userId).last("FOR UPDATE"));
				Long pending = notificationMapper.selectCount(new LambdaQueryWrapper<Notification>()
						.eq(Notification::getUserId, userId).eq(Notification::getIsRead, false)
						.eq(Notification::getType, notification.getType())
						.inSql(Notification::getPublishId, "SELECT id FROM eip_notification_publish WHERE source_type='BUSINESS'")
						.isNull(Notification::getBusinessId)
						.eq(Notification::getBusinessType, notification.getBusinessType()));
				if (pending != null && pending > 0) continue;
				notification.setBusinessId(null);
				notification.setBusinessNo(null);
				notification.setContent("有新的" + notification.getTitle() + "，请前往对应业务页面集中处理。");
			}
			notificationMapper.insert(notification);
			inserted.add(notification);
		}
		registerPushAfterCommit(inserted, tenants.captureTenant());
	}

	private void registerPushAfterCommit(List<Notification> notifications, TenantWork tenant) {
		if (notifications.isEmpty()) {
			return;
		}
		if (!TransactionSynchronizationManager.isSynchronizationActive()) {
			tenant.run(() -> notifications.forEach(n -> pushGateway.push(tenant.tenantId(), n)));
			return;
		}
		TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
			@Override
			public void afterCommit() {
				try { tenant.run(() -> notifications.forEach(n -> pushGateway.push(tenant.tenantId(), n))); }
				catch (RuntimeException error) { log.warn("通知已保存，企业不可用或推送失败 tenantId={}", tenant.tenantId()); }
			}
		});
	}

}
