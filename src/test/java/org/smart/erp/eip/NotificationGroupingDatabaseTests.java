package org.smart.erp.eip;

import com.baomidou.mybatisplus.core.MybatisConfiguration;
import com.baomidou.mybatisplus.spring.MybatisSqlSessionFactoryBean;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.mybatis.spring.SqlSessionTemplate;
import org.smart.erp.common.security.CurrentUser;
import org.smart.erp.eip.converter.NotificationConverter;
import org.smart.erp.eip.dto.NotificationPageDto;
import org.smart.erp.eip.mapper.NotificationMapper;
import org.smart.erp.eip.mapper.NotificationPublishMapper;
import org.smart.erp.eip.entity.NotificationPublish;
import org.smart.erp.eip.enums.NotificationSourceType;
import org.smart.erp.eip.service.impl.NotificationInboxServiceImpl;
import org.smart.erp.system.mapper.UserMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import java.util.UUID;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@EnabledIfEnvironmentVariable(named="ERP_NOTIFICATION_TEST_DB", matches="jdbc:mysql://.+/")
class NotificationGroupingDatabaseTests {
    String name = "erp_notify_" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
    JdbcTemplate admin;
    JdbcTemplate db;
    NotificationInboxServiceImpl inbox;
    @BeforeEach void setup() throws Exception {
        String url = System.getenv("ERP_NOTIFICATION_TEST_DB");
        admin = new JdbcTemplate(new DriverManagerDataSource(url, "root", ""));
        admin.execute("CREATE DATABASE " + name);
        var source = new DriverManagerDataSource(url + name + "?useSSL=false&allowPublicKeyRetrieval=true", "root", "");
        db = new JdbcTemplate(source);
        db.execute("CREATE TABLE eip_notification_publish (id BIGINT PRIMARY KEY, source_type VARCHAR(20))");
        db.execute("INSERT INTO eip_notification_publish VALUES (1,'BUSINESS'),(2,'SYSTEM')");
        db.execute("CREATE TABLE eip_notification (id BIGINT PRIMARY KEY, user_id BIGINT, type TINYINT, title VARCHAR(200), content TEXT, business_id BIGINT, business_no VARCHAR(100), business_type VARCHAR(100), publish_id BIGINT, is_read BOOLEAN, read_time DATETIME, create_time DATETIME, update_time DATETIME)");
        db.execute("INSERT INTO eip_notification(id,user_id,type,title,content,business_type,is_read,create_time,publish_id) VALUES " +
                "(1,1,3,'采购待办','a','PURCHASE_ORDER_PENDING_APPROVAL',0,NOW(),1)," +
                "(2,1,3,'采购待办','b','PURCHASE_ORDER_PENDING_APPROVAL',0,NOW(),1)," +
                "(3,1,3,'报工待办','c','PRODUCTION_REPORT_PENDING_APPROVAL',0,NOW(),1)," +
                "(4,1,2,'预警','d',NULL,0,NOW(),1)," +
                "(5,2,3,'其他用户','e','PURCHASE_ORDER_PENDING_APPROVAL',0,NOW(),1)," +
                "(6,1,3,'系统消息','f','PURCHASE_ORDER_PENDING_APPROVAL',0,NOW(),2)");
        var factory = new MybatisSqlSessionFactoryBean(); factory.setDataSource(source);
        var config = new MybatisConfiguration(); config.setMapUnderscoreToCamelCase(true); factory.setConfiguration(config);
        var sf = factory.getObject(); sf.getConfiguration().addMapper(NotificationMapper.class);
        var mapper = new SqlSessionTemplate(sf).getMapper(NotificationMapper.class);
        var user = mock(CurrentUser.class); when(user.getUserId()).thenReturn(1L);
        var publishes = mock(NotificationPublishMapper.class);
        var business = new NotificationPublish(); business.setSourceType(NotificationSourceType.BUSINESS);
        when(publishes.selectById(1L)).thenReturn(business);
        inbox = new NotificationInboxServiceImpl(mapper, user, new NotificationConverter(), mock(UserMapper.class), publishes);
    }
    @AfterEach void cleanup() { if (admin != null) admin.execute("DROP DATABASE IF EXISTS " + name); }
    @Test void groupsUnreadTasksWithoutLosingHistoryOrMixingUsers() {
        assertThat(inbox.unreadCount()).isEqualTo(4);
        var page = inbox.page(new NotificationPageDto());
        assertThat(page.getTotal()).isEqualTo(4);
        var purchase = page.getRecords().stream().filter(n -> Integer.valueOf(2).equals(n.getGroupCount())).findFirst().orElseThrow();
        assertThat(purchase.getGroupCount()).isEqualTo(2);
        assertThat(purchase.getContent()).contains("2 条未读消息");
        inbox.markAsRead(purchase.getId());
        assertThat(inbox.unreadCount()).isEqualTo(3);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM eip_notification WHERE user_id=1 AND is_read=1", Integer.class)).isEqualTo(2);
        assertThat(db.queryForObject("SELECT COUNT(*) FROM eip_notification WHERE user_id=2 AND is_read=0", Integer.class)).isEqualTo(1);
    }
}
