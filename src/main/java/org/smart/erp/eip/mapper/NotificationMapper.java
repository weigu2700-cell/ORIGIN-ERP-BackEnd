package org.smart.erp.eip.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.smart.erp.eip.entity.Notification;
import org.smart.erp.eip.service.NotificationNodes;
import java.util.List;

@Mapper
public interface NotificationMapper extends BaseMapper<Notification> {
    String KEY = "CASE WHEN n.is_read=0 AND n.type=3 AND n.business_type IN " + NotificationNodes.SQL_TASKS
            + " AND EXISTS (SELECT 1 FROM eip_notification_publish p WHERE p.id=n.publish_id AND p.source_type='BUSINESS')"
            + " THEN CONCAT('node:', n.business_type) ELSE CONCAT('id:', n.id) END";
    String FILTER = " n.user_id=#{userId} AND (#{isRead} IS NULL OR n.is_read=#{isRead}) ";

    @Select("SELECT COUNT(DISTINCT " + KEY + ") FROM eip_notification n WHERE " + FILTER)
    long countInboxGroups(@Param("userId") Long userId, @Param("isRead") Boolean isRead);

    @Select("SELECT * FROM (SELECT n.*, ROW_NUMBER() OVER (PARTITION BY " + KEY
            + " ORDER BY n.create_time DESC,n.id DESC) AS group_rank, COUNT(*) OVER (PARTITION BY " + KEY
            + ") AS group_count FROM eip_notification n WHERE " + FILTER
            + ") grouped WHERE group_rank=1 ORDER BY create_time DESC,id DESC LIMIT #{offset},#{limit}")
    List<Notification> pageInboxGroups(@Param("userId") Long userId, @Param("isRead") Boolean isRead,
                                      @Param("offset") long offset, @Param("limit") int limit);
}
