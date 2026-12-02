package org.smart.erp.eip.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.RequiredArgsConstructor;
import org.smart.erp.common.exception.BusinessException;
import org.smart.erp.common.security.CurrentUser;
import org.smart.erp.eip.converter.NotificationConverter;
import org.smart.erp.eip.dto.NotificationPageDto;
import org.smart.erp.eip.entity.Notification;
import org.smart.erp.eip.mapper.NotificationMapper;
import org.smart.erp.eip.mapper.NotificationPublishMapper;
import org.smart.erp.eip.enums.NotificationSourceType;
import org.smart.erp.eip.service.NotificationInboxService;
import org.smart.erp.eip.service.NotificationNodes;
import org.smart.erp.eip.vo.NotificationVo;
import org.smart.erp.system.entity.User;
import org.smart.erp.system.mapper.UserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class NotificationInboxServiceImpl implements NotificationInboxService {

	private final NotificationMapper notificationMapper;

	private final CurrentUser currentUser;

	private final NotificationConverter converter;
	private final UserMapper userMapper;
	private final NotificationPublishMapper publishMapper;

	private boolean isGroupedTask(Notification notification) {
		if (!NotificationNodes.isTask(notification) || notification.getPublishId() == null) return false;
		var publish = publishMapper.selectById(notification.getPublishId());
		return publish != null && publish.getSourceType() == NotificationSourceType.BUSINESS;
	}

	@Override
	public Page<NotificationVo> page(NotificationPageDto dto) {
		NotificationPageDto query = dto == null ? new NotificationPageDto() : dto;
		int pageNum = defaultValue(query.getPageNum(), 1);
		int pageSize = Math.min(defaultValue(query.getPageSize(), 10), 100);
		long total = notificationMapper.countInboxGroups(currentUser.getUserId(), query.getIsRead());
		Page<NotificationVo> result = new Page<>(pageNum, pageSize, total);
		result.setRecords(notificationMapper.pageInboxGroups(currentUser.getUserId(), query.getIsRead(),
				(long) (pageNum - 1) * pageSize, pageSize).stream().map(converter::toVo).toList());
		return result;
	}

	@Override
	public NotificationVo get(Long notificationId) {
		Notification notification = notificationMapper
			.selectOne(new LambdaQueryWrapper<Notification>().eq(Notification::getId, notificationId)
				.eq(Notification::getUserId, currentUser.getUserId()));
		if (notification == null) {
			throw new BusinessException(404, "通知不存在");
		}
		if (!Boolean.TRUE.equals(notification.getIsRead()) && isGroupedTask(notification)) {
			Long count = notificationMapper.selectCount(new LambdaQueryWrapper<Notification>()
					.eq(Notification::getUserId, currentUser.getUserId()).eq(Notification::getIsRead, false)
					.eq(Notification::getType, notification.getType())
					.inSql(Notification::getPublishId, "SELECT id FROM eip_notification_publish WHERE source_type='BUSINESS'")
					.eq(Notification::getBusinessType, notification.getBusinessType()));
			notification.setGroupCount(count == null ? 1 : Math.toIntExact(count));
		}
		return converter.toVo(notification);
	}

	@Override
	public Long unreadCount() {
		return notificationMapper.countInboxGroups(currentUser.getUserId(), false);
	}

	@Override
	@Transactional(rollbackFor = Exception.class)
	public void markAsRead(Long notificationId) {
		userMapper.selectOne(new LambdaQueryWrapper<User>().eq(User::getId, currentUser.getUserId()).last("FOR UPDATE"));
		Notification target = notificationMapper.selectOne(new LambdaQueryWrapper<Notification>()
				.eq(Notification::getId, notificationId).eq(Notification::getUserId, currentUser.getUserId()));
		if (target == null || Boolean.TRUE.equals(target.getIsRead())) return;
		if (isGroupedTask(target)) {
			notificationMapper.update(null, new LambdaUpdateWrapper<Notification>()
					.eq(Notification::getUserId, currentUser.getUserId()).eq(Notification::getIsRead, false)
					.eq(Notification::getType, target.getType()).eq(Notification::getBusinessType, target.getBusinessType())
					.inSql(Notification::getPublishId, "SELECT id FROM eip_notification_publish WHERE source_type='BUSINESS'")
					.set(Notification::getIsRead, true).set(Notification::getReadTime, LocalDateTime.now()));
			return;
		}
		notificationMapper.update(null,
				new LambdaUpdateWrapper<Notification>().eq(Notification::getId, notificationId)
					.eq(Notification::getUserId, currentUser.getUserId())
					.eq(Notification::getIsRead, false)
					.set(Notification::getIsRead, true)
					.set(Notification::getReadTime, LocalDateTime.now()));
	}

	@Override
	@Transactional(rollbackFor = Exception.class)
	public void markAllAsRead() {
		userMapper.selectOne(new LambdaQueryWrapper<User>().eq(User::getId, currentUser.getUserId()).last("FOR UPDATE"));
		notificationMapper.update(null,
				new LambdaUpdateWrapper<Notification>().eq(Notification::getUserId, currentUser.getUserId())
					.eq(Notification::getIsRead, false)
					.set(Notification::getIsRead, true)
					.set(Notification::getReadTime, LocalDateTime.now()));
	}

	private static int defaultValue(Integer value, int fallback) {
		return value == null || value < 1 ? fallback : value;
	}

}
