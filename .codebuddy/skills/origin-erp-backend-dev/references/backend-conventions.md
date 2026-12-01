# 后端约定详解

## 1. 分层与纵向切片

```text
Controller  →  Service 接口  →  Service 实现  →  Mapper  →  Entity
   DTO/VO        权限码            事务/规则        BaseMapper    表名映射
```

业务模块的标准子包：`controller / service / service.impl / mapper / entity / dto / vo / enums / converter`。

### Controller

- 注解：`@RestController`、`@RequestMapping`、`@Validated`。
- 入参：`*Dto`；出参：`Result<T>`；不写核心业务。
- 补 `@Operation` / `@Tag` 等 OpenAPI 注解。

代表性路径：`src/main/java/org/smart/erp/sales/controller/SalesOrderController.java`。

### Service 接口

- 继承 `IService<Entity>`。
- **权限注解放这里**，例如：

```java
public interface SalesOrderService extends IService<SalesOrder> {
    @PreAuthorize("hasAnyAuthority('sales:order:confirm')")
    void confirm(Long orderId);
}
```

### Service 实现

- 继承 `ServiceImpl<Mapper, Entity>`。
- 跨表写操作使用 `@Transactional(rollbackFor = Exception.class)`。
- 状态机、库存规则、权限二次校验都在这里。

```java
@Service
public class SalesOrderServiceImpl
        extends ServiceImpl<SalesOrderMapper, SalesOrder>
        implements SalesOrderService {
    @Override
    @Transactional(rollbackFor = Exception.class)
    public void confirm(Long orderId) {
        // 校验状态 → 预占库存 → 生成发货草稿 → 更新单据状态
    }
}
```

### Mapper

- `@Mapper` + `extends BaseMapper<Entity>`。
- 复杂 SQL 放 `src/main/resources/mapper/*.xml`，`mapper-locations: classpath*:mapper/*.xml`。

### Entity

```java
@Data
@TableName("sal_order")
public class SalesOrder {
    @TableId(value = "id", type = IdType.ASSIGN_ID)
    private Long id;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;

    @Version
    private Integer version;

    @TableLogic
    private Integer deleted;
}
```

- 主键：`Long`，`IdType.ASSIGN_ID`；JS 客户端按字符串处理。
- 审计字段由 `common/config/MyMetaObjectHandler.java` 自动填充。
- 逻辑删除用 `@TableLogic`，乐观锁用 `@Version`。

## 2. 命名规则

| 类型 | 命名 | 说明 |
| --- | --- | --- |
| 请求 DTO | `*AddDto` / `*UpdateDto` / `*PageDto` | 不直接复用 Entity 当请求体 |
| 响应 VO | `*Vo` | 避免序列化内部字段 |
| 枚举 | `enums/` 包 | 用 MyBatis-Plus 映射数据库值，避免魔法数字 |
| 异常 | `BusinessException(code, message)` | 由 `GlobalException` 统一封装 |
| 返回 | `Result.success(data)` | 结构 `{code,msg,data}`，成功码 200 |

注意 `master/dto/FactoryDTO` 是**包**，不是外层类加嵌套类；正确 import：`org.smart.erp.master.dto.FactoryDTO.FactoryAddDto`。`system/Enum/` 也是大写包名。

## 3. 用户与权限

- `CurrentUser` 从 `SecurityContextHolder` 的 `LoginUser` 取，见 `common/security/CurrentUserImpl.java`。
- 不要在 Controller 信任客户端传来的 userId。
- 权限码写在 Service 接口的 `@PreAuthorize`；新增功能沿用同模块命名风格，例如 `purchase:order:*`、`sales:order:*`。
- 业务操作仍由领域 Service 校验，AI 工具不得绕过 RBAC。

## 4. 事务、状态与库存

- 跨表写必须原子化；单据与库存变化不能拆到两个事务。
- 状态切换必须校验当前状态，禁止客户端跳过确认/审批。
- 可用库存 = 在库量 − 预留量。
- 草稿与确认分离：确认动作才触发实际库存流水。
- 采购入库、BOM 等相关入口使用 Redisson 锁；新增并发敏感逻辑复用同一模式。
- 为库存不足、重复确认、权限不足、状态非法写测试。

## 5. 租户、IM、RAG 边界

- `single`：完整业务默认模式。
- `multi`：组织身份链路已接通，普通业务仍返回 503。
- `im`：默认关闭，需要 `SPRING_CONFIG_ADDITIONAL_LOCATION` 加载根目录 `application-im.yaml`，并依赖 S3/扫描配置。
- `rag`：只有模型、Mapper、配置，未接主链路。
- 客户订货商城、知识库、表单配置、跨节点 WebSocket 投递尚未交付。

## 6. 配置与迁移

- 配置入口：`src/main/resources/application.yaml`；IM 配置：`application-im.yaml`（仓库根目录）。
- Flyway：`classpath:db/migration`，`baseline-on-migrate=true`，基线版本 1。
- 租户/平台独立轨道：`db/tenant-migration`、`db/platform-migration`，独立 history 表。
- 已执行脚本不可改写；新增字段时同步实体、DTO、VO、Mapper 查询、SQL 脚本和回归数据。
- 生产必须外部注入数据库、Redis、JWT 与 AI 凭据；不要依赖仓库内开发默认值。
