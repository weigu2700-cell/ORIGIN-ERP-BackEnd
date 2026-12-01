---
doc_id: origin-erp-backend-ai-friendly
title: "AI Friendly Document · Origin ERP 后端开发入口"
audience: [ai-agent, codebuddy, human-developer]
scope: origin-erp-service/backend
canonical: true
version: 1.1
updated: 2026-12-01
---

# AI Friendly Document · Origin ERP 后端开发入口

> 这是本项目为 AI Agent / CodeBuddy 提供的权威后端开发入口。它把“该改哪里、不能改哪里、怎么验证”写成可检索、可路由、可勾选的规则。遇到本文件与旧文档冲突，以源码和本文件为准，并在 PR 中同步更新。

## 0. AI_CONTEXT（先读这里）

```yaml
ai_context:
  repo_root: .
  source_root: src/main/java/org/smart/erp
  build_tool: ./mvnw
  runtime:
    java: 21
    framework: Spring Boot 4.1.0 / Spring Framework 7
    orm: MyBatis-Plus 3.5.17
    database: MySQL
    cache: Redis / Redisson
    migration: Flyway 12
    realtime: Spring WebSocket /ws/notification
    ai: Spring AI 2.0, OpenAI-compatible
  api:
    base_url: http://localhost:8080
    openapi: /v3/api-docs
    swagger: /swagger-ui.html
    normal_response: "{code,msg,data}"
    stream_response: SSE (no Result wrapper)
  modes:
    single: full business
    multi: identity only, business returns 503
  required_env:
    - AI_API_KEY   # no default; placeholder only boots, not for assistant calls
  delivery_boundaries:
    rag: draft
    im: disabled_by_default
    multi_business: not_delivered
    customer_mall: planned
  read_order:
    - docs/ai-development.md          # this file
    - docs/development.md
    - docs/ai-architecture.md
    - README.md
    - sql/bootstrap/README.md
    - .codebuddy/skills/origin-erp-backend-dev/SKILL.md
```

## 1. 任务路由

| 用户意图关键词 | 直达章节 | 必做动作 |
| --- | --- | --- |
| 新增接口、API、Controller、Service、Mapper | [§5.1](#51-新增业务接口) | 搜索同构代码 → 输出改动清单 → 补测试与 OpenAPI |
| 订单状态、库存、预占、出库、入库、报工 | [§5.2](#52-修改订单状态或库存) | 校验状态机、在库−预留、确认触发流水、事务与锁 |
| AI 工具、助手、SSE、审批提案、对话 | [§5.3](#53-新增-ai-查询动作工具) | 白名单注册、上下文恢复、SSE 契约、Redis 动作 |
| 表、字段、数据库、Flyway、迁移 | [§5.4](#54-数据库变更与-flyway) | 新增版本，不改历史脚本，三轨分治 |
| 多租户、IM、RAG | [§5.5](#55-多租户-im-与阶段边界) | 按当前交付边界实现 |
| 启动失败、编译错误、Lombok、端口 | [§6](#6-排障决策树) | 日志 → 端口 → 环境变量 → 注解处理 → 包名大小写 |
| 测试、验证、打包、Definition of Done | [§7](#7-验证清单-definition-of-done) | compile / test / package / curl 冒烟 |

## 2. 硬规则：DO / DON'T

| DO | DON'T |
| --- | --- |
| 先搜索同模块已有实现，再输出改动清单 | 不猜测包路径或凭空新建同构类 |
| 权限注解放 Service 接口，使用精确权限码 | 不在 Controller 里自行判断权限 |
| 跨表写加 `@Transactional`，状态与库存规则放 Service | 不在 Controller 写业务，不直接 UPDATE 业务表 |
| 请求用 `*AddDto/*UpdateDto/*PageDto`，响应用 `*Vo` | 不复用实体当请求体 |
| 用 `BusinessException(code,msg)` + `Result` | 不自定义散乱的返回结构 |
| 表结构变化新增 Flyway 版本 | 不改写已执行脚本 |
| AI 工具显式注册并复用领域 Service 的 RBAC | 不绕过权限直接拼 SQL |
| 生产配置用环境变量注入 | 不提交密码、JWT、API Key、内网地址 |
| 验证以实际运行结果为准 | 不把 Docker 缺失导致的测试跳过视为通过 |

## 3. 模块地图

源码根：`src/main/java/org/smart/erp`。

| 模块 | 职责 | 典型入口 |
| --- | --- | --- |
| `system` | 登录、用户、角色、权限、菜单、缓存 | `system/controller`、`system/service` |
| `tenant` | 组织身份、平台/租户数据源、路由、租户迁移 | `tenant/config`、`TenantFlyway.java` |
| `master` | 客户、供应商、物料、工厂、仓库、车间、产线 | `master/controller`、`master/entity` |
| `sales` | 销售订单、确认/取消、库存预留、销售出库 | `sales/controller/SalesOrderController.java` |
| `purchase` | 采购需求、采购订单、入库审核、上架 | `purchase/service/impl/PurchaseInStockServiceImpl.java` |
| `production` | BOM、生产需求、生产订单、领料、报工 | `production/service/impl` |
| `inventory` | 材料库存、库存流水、成品入库 | `inventory/service/impl/MaterialStockServiceImpl.java` |
| `eip` | 通知发布、收件箱、WebSocket 推送、模板 | `eip/service/impl` |
| `ai` | 对话、查询工具、待确认动作、RAG 草稿 | `ai/config/AiQueryTools.java`、`ai/config/AiActionTool.java` |
| `im` | 员工实时聊天，默认关闭 | `im/ImConfiguration.java` |
| `common` | `Result`、异常、JWT/CurrentUser、Redis、序列、Excel | `common/result/Result.java`、`common/security` |

业务模块通常包含 `controller / service / service.impl / mapper / entity / dto / vo / enums / converter` 子包。

## 4. 代码约定

```text
Controller  →  Service 接口  →  Service 实现  →  Mapper  →  Entity
   DTO/VO        权限码            事务/规则        BaseMapper    表名映射
```

- Controller：`@RestController`、`@RequestMapping`、`@Validated`、`Result.success(...)`；只做校验与响应封装。
- Service 接口：继承 `IService<Entity>`；权限注解放这里，例如 `@PreAuthorize("hasAnyAuthority('sales:order:confirm')")`。
- Service 实现：继承 `ServiceImpl<Mapper, Entity>`；跨表写用 `@Transactional`，状态机与库存规则在这里。
- Mapper：`@Mapper` + `extends BaseMapper<Entity>`；复杂 SQL 放 `src/main/resources/mapper/*.xml`。
- Entity：`@Data`、`@TableName("表名")`、`@TableId(value = "id", type = IdType.ASSIGN_ID)`；逻辑删除 `@TableLogic`、乐观锁 `@Version`、审计字段 `FieldFill`。
- DTO/VO：请求 `*AddDto/*UpdateDto/*PageDto`，响应 `*Vo`；枚举放 `enums/`，没有统一 `query/` 包。
- 异常：`BusinessException(code, message)`，由 `common/exception/GlobalException.java` 统一处理。
- 当前用户：`CurrentUser` 从 `SecurityContextHolder` 的 `LoginUser` 取，见 `common/security/CurrentUserImpl.java`。
- JavaScript 客户端：`Long` ID 按字符串处理。
- 业务操作一律走领域 Service，不直接 UPDATE 业务表；状态切换必须校验当前状态。
- 可用库存 = 在库 − 预留；实际库存变化发生在确认入库/出库，不是生成草稿时。
- 采购入库、BOM 等并发敏感路径复用 Redisson 锁，事务覆盖单据与库存变化。
- 新增或修改接口时同步 OpenAPI 注解、客户端契约与测试。

## 5. 任务配方

### 5.1 新增业务接口

1. 搜索同模块 Controller/Service，确认权限码风格、DTO/VO 命名和返回体。
2. 新增/扩展 `*Dto`、`*Vo`；实体字段变化时同步 DTO、VO、Mapper 查询和 Flyway 脚本。
3. Service 接口声明方法并挂 `@PreAuthorize`；实现类写业务规则，跨表写加事务。
4. Mapper 继承 `BaseMapper`；复杂查询写 XML，避免散落的魔法数字。
5. Controller 只做校验和 `Result` 封装，补 OpenAPI 注解。
6. 补 Service 单测；涉及数据库时补继承 `MySqlIntegrationTest` 的集成测试（需要 Docker）。
7. 更新 README/开发文档中的对外契约。

### 5.2 修改订单状态或库存

1. 找到状态枚举与现有流转方法，禁止只改字段值。
2. 预占、释放、在库、可用量分别处理；可用量 = 在库 − 预留。
3. 草稿与确认分离：确认动作才触发实际库存流水。
4. 并发敏感路径复用 Redisson 锁，并保证事务边界覆盖单据与库存变化。
5. 为不足库存、重复确认、权限不足、状态非法写测试。

### 5.3 新增 AI 查询/动作工具

1. 只读查询工具放 `ai/tool/query/`，并在 `ai/config/AiQueryTools.java` 显式注册；未注册不会被模型调用。
2. 写/审批类能力放 `ai/tool/action/`，在 `ai/config/AiActionTool.java` 注册；仅流式对话加载动作工具。
3. 工具通过 `ToolExecutionSupport` 恢复租户/用户上下文，并复用领域 Service 的 RBAC。
4. 保持 SSE 契约：字段 `type`、`content`；事件 `CONTENT/TITLE/ACTION/ERROR`；请求字段 `conversationId`、`message`。
5. 待确认动作写 Redis，TTL 10 分钟；`AiPendingAction` 必须保留 Jackson 类型信息，确认后由领域服务执行。
6. 不要改 `ai/assistant/service/impl/AiAssistantServiceImpl.java`（0 字节空壳）；真实实现在 `ai/service/impl/AiAssistantServiceImpl.java`。
7. RAG 仍是草稿：只有模型、Mapper 和配置，没有上传/切分/检索服务。

### 5.4 数据库变更与 Flyway

1. single 轨道新增脚本到 `src/main/resources/db/migration/`，版本号递增。
2. 已执行脚本不可改写；旧库通过 `baseline-on-migrate` 从版本 1 接管。
3. 租户库和平台库分别使用 `db/tenant-migration`、`db/platform-migration` 与独立 history 表。
4. 新增字段时同步实体、DTO、VO、Mapper 查询、SQL 脚本和回归数据。
5. 在迁移说明中记录向前兼容性和回滚思路。

### 5.5 多租户、IM 与阶段边界

- `multi` 已接通组织身份、数据源路由、Flyway、缓存与异步隔离，但普通业务仍返回 503。
- IM 默认关闭；开启需要额外配置文件、S3/扫描服务与可用模型配置。
- 客户订货商城、知识库、表单配置、跨节点 WebSocket 投递尚未交付。

## 6. 排障决策树

| 症状 | 先检查 | 处理 |
| --- | --- | --- |
| 启动报占位符无法解析 | `AI_API_KEY` 是否设置 | 本地设 `placeholder`；助手联调换真实凭据 |
| 8080 已被占用 | `lsof -nP -iTCP:8080 -sTCP:LISTEN` | 结束旧进程或改端口 |
| 数据库连接失败 | 3306 端口、账号密码、`SPRING_DATASOURCE_*` | 启动 MySQL / 修正环境变量 |
| Redis 连接失败 | 6379 端口、Docker 容器 | 启动 Redis 容器或修正 `SPRING_DATA_REDIS_*` |
| 编译报 getter/setter 不存在 | IDE/Maven 注解处理、`pom.xml` 的 lombok 处理器 | 开启注解处理；不要手写 Lombok 已能生成的方法 |
| 编译报类重复 / 找不到符号 | `FactoryDto` vs `FactoryDTO` import | 统一为 `org.smart.erp.master.dto.FactoryDTO.*` |
| Flyway 版本警告 | MySQL 版本是否高于已验证版本 | 警告通常不阻断；迁移失败单独处理 |
| 集成测试未运行 | Docker 是否可用、测试注解 | 不要把跳过视为通过 |
| 助手调用报错 | 是否使用 `placeholder` | 换真实 API Key |
| multi 业务返回 503 | `tenancy.mode` | 这是当前边界，不是 bug |

## 7. 验证清单（Definition of Done）

- [ ] `./mvnw clean compile` 通过，无新增编译错误。
- [ ] `./mvnw test` 通过；需要的集成测试确实运行，而不是被跳过。
- [ ] `./mvnw clean package` 通过。
- [ ] 启动后 `/v3/api-docs` 返回 200；新接口有 OpenAPI 定义。
- [ ] 权限码、事务、状态校验、库存边界已覆盖测试。
- [ ] 表结构变化通过新增 Flyway 版本，未改写历史脚本。
- [ ] 未提交生产密码、JWT、API Key 或个人内网地址。
- [ ] README/开发文档/接口契约已同步。
- [ ] AI 工具变更保持白名单、上下文恢复、确认动作和 SSE 契约不变。

## 8. 提示模板

```text
先读 docs/ai-development.md（AI Friendly Document）和 .codebuddy/skills/origin-erp-backend-dev/SKILL.md。
在 purchase 模块新增“采购订单关闭”接口：
1. 搜索同构接口并列出改动清单；
2. 权限码沿用 purchase:order:* 风格，注解放 Service 接口；
3. 关闭前校验当前订单状态，跨表写加事务；
4. 补 Service 单测和 OpenAPI 注解；
5. 运行 ./mvnw clean compile 与相关测试，报告结果。
```

```text
后端启动失败，请按 docs/ai-development.md 第 6 节决策树排查：
日志 → 端口 → 环境变量 → Lombok 注解处理 → 包名大小写，不要直接改数据库脚本。
```

## 9. 相关文档

- [开发与部署参考](development.md)
- [AI 模块](ai-architecture.md)
- [数据库初始化](../sql/bootstrap/README.md)
- [Flyway 与租户维护](plans/tenancy-t3-flyway.md)
- [缓存与异步隔离](plans/tenancy-t4-isolation.md)
- [项目级后端 Skill](../.codebuddy/skills/origin-erp-backend-dev/SKILL.md)
