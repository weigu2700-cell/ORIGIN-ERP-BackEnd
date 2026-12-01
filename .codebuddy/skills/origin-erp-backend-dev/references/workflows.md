# 详细工作流

## 1. 新增或修改业务接口

1. 搜索同模块 Controller/Service，记录权限码、DTO/VO 命名、返回体、现有测试。
2. 输出改动清单（见下）。
3. 新增/扩展 `*Dto`、`*Vo`；实体字段变化时同步 DTO、VO、Mapper 查询和 Flyway 脚本。
4. Service 接口声明方法并挂 `@PreAuthorize`；实现类写业务规则，跨表写加事务。
5. Mapper 继承 `BaseMapper`；复杂查询写 XML。
6. Controller 只做校验和 `Result` 封装，补 OpenAPI 注解。
7. 补 Service 单测；涉及数据库时补继承 `MySqlIntegrationTest` 的集成测试。
8. 更新 README/开发文档中的对外契约。
9. 执行 `./mvnw clean compile`、相关测试、`./mvnw clean package`，启动后 curl `/v3/api-docs`。

### 改动清单模板

```text
## 改动清单
- 目标模块：
- 同构参考文件：
- 将修改：Controller / DTO / VO / Service 接口 / Service 实现 / Mapper / Entity / SQL / 测试 / 文档
- 权限码：
- 事务边界：
- 状态/库存约束：
- 验证命令：
```

## 2. 修改订单状态或库存

1. 找到状态枚举与现有流转方法，禁止只改字段值。
2. 区分预占、释放、在库、可用量；可用量 = 在库 − 预留。
3. 草稿与确认分离：确认动作才触发实际库存流水。
4. 并发敏感路径复用 Redisson 锁，并保证事务边界覆盖单据与库存变化。
5. 补测试：库存不足、重复确认、权限不足、状态非法、并发冲突。
6. 验证库存流水与单据状态一致。

## 3. 新增 AI 查询/动作工具

1. 只读工具放 `ai/tool/query/`，并在 `ai/config/AiQueryTools.java` 显式注册。
2. 写/审批工具放 `ai/tool/action/`，在 `ai/config/AiActionTool.java` 注册；仅流式对话加载。
3. 工具通过 `ToolExecutionSupport` 恢复租户/用户上下文，复用领域 Service 的 RBAC。
4. 保持 SSE 契约：字段 `type`、`content`；事件 `CONTENT/TITLE/ACTION/ERROR`；请求字段 `conversationId`、`message`。
5. 待确认动作写 Redis，TTL 10 分钟；`AiPendingAction` 保留 Jackson 类型信息。
6. 不改 `ai/assistant/service/impl/AiAssistantServiceImpl.java`（0 字节空壳）。
7. 用模型桩测试工具调用，不替代真实模型联调。
8. 验证白名单、上下文恢复、确认动作和 SSE 契约未变。

## 4. 数据库变更与 Flyway

1. single 轨道新增脚本到 `src/main/resources/db/migration/`，版本号递增。
2. 已执行脚本不可改写；旧库通过 `baseline-on-migrate` 从版本 1 接管。
3. 租户库和平台库分别使用 `db/tenant-migration`、`db/platform-migration` 与独立 history 表。
4. 新增字段时同步实体、DTO、VO、Mapper 查询、SQL 脚本和回归数据。
5. 写迁移说明：向前兼容性、回滚思路、是否影响租户库。
6. 在干净开发库跑 `verify`，避免直接在业务库重跑 `schema`。

## 5. 增加测试

- 普通 Service 单测不需要 Docker。
- 数据库集成测试继承 `src/test/java/org/smart/erp/support/MySqlIntegrationTest.java`，使用 Testcontainers MySQL 8.4。
- IM 集成测试可能还需要 Redis 与 MinIO。
- 文档称 Docker 缺失自动跳过，但测试注解未声明 `disabledWithoutDocker`；不要把跳过视为通过。
- 模型桩测试不替代真实模型 API 联调。

## 6. 更新文档

- 对外契约变化：更新 README、`docs/development.md`、OpenAPI 注解与客户端类型。
- AI 相关变化：更新 `docs/ai-architecture.md` 与 AI Friendly Document 对应章节。
- 新增开发约定：同时更新 `docs/ai-development.md` 与 Skill reference，避免双份真相。

## 完成报告模板

```text
## 完成报告
- 改动摘要：
- 验证结果：compile / test / package / curl
- 风险与未决项：
```
