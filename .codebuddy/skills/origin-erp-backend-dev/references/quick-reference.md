# 后端速查

权威入口见 `../../../../docs/ai-development.md`（AI Friendly Document）。本文件只保留高频事实；详细规则按 `SKILL.md` 的任务路由加载其它 reference。

## 模块

- `system`：用户/角色/权限/菜单；`tenant`：组织与数据源路由。
- `master`：主数据；`sales` / `purchase` / `production` / `inventory`：业务单据与库存。
- `eip`：通知与 WebSocket；`ai`：对话/工具/动作；`im`：实时聊天，默认关闭；`common`：公共能力。

源码根：`src/main/java/org/smart/erp`。

## 分层

```text
Controller(@Validated, Result.success) 
  → Service 接口(extends IService<Entity>, @PreAuthorize)
  → Service 实现(extends ServiceImpl<Mapper, Entity>, @Transactional)
  → Mapper(@Mapper, extends BaseMapper<Entity>)
  → Entity(@TableName, @TableId(ASSIGN_ID), @TableLogic, @Version)
```

- DTO：`*AddDto/*UpdateDto/*PageDto`；VO：`*Vo`；异常：`BusinessException(code,msg)`。
- 权限注解在 Service 接口，当前用户由 `CurrentUser` 从 `SecurityContextHolder` 取。
- 普通返回 `{code,msg,data}`；AI 流式为 SSE。

## 命令

```bash
python3 sql/bootstrap/run.py schema -h127.0.0.1 -uroot -p
python3 sql/bootstrap/run.py seed-dev -h127.0.0.1 -uroot -p
python3 sql/bootstrap/run.py verify -h127.0.0.1 -uroot -p

AI_API_KEY=placeholder ./mvnw spring-boot:run
./mvnw clean compile
./mvnw test
./mvnw clean package
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/v3/api-docs
python3 sql/bootstrap/test_seed.py
python3 sql/platform/test_tenants.py
```

## 环境变量

- 数据源：`SPRING_DATASOURCE_URL/USERNAME/PASSWORD`
- Redis：`SPRING_DATA_REDIS_HOST/PORT`
- JWT：`JWT_SECRET`、`JWT_EXPIRATION_MILLIS`
- AI：`AI_API_KEY`（必填）、`AI_EMBEDDING_MODEL`、`AI_EMBEDDING_API_KEY`
- single：`TENANT_SINGLE_ID/CODE`
- IM：`IM_ENABLED`、`IM_WEB_ORIGIN`、`IM_STORAGE_*`、`IM_SCANNER_*`
- IM 配置文件：`SPRING_CONFIG_ADDITIONAL_LOCATION=file:/absolute/path/application-im.yaml`

## AI 模块

- 查询工具白名单：`ai/config/AiQueryTools.java`
- 动作工具白名单：`ai/config/AiActionTool.java`（仅流式对话加载）
- 真实实现：`ai/service/impl/AiAssistantServiceImpl.java`
- 空壳文件：不要在 `ai/assistant/service/impl/AiAssistantServiceImpl.java` 上改
- SSE 字段：`type`、`content`；事件：`CONTENT/TITLE/ACTION/ERROR`
- 待确认动作：Redis，TTL 10 分钟，保留 Jackson 类型信息
- RAG：草稿，未接入主链路

## 陷阱

- `master/dto/FactoryDTO` 与 `system/Enum` 包名大小写敏感。
- `application.yaml` 有开发密码和 JWT 默认密钥；生产用环境变量覆盖。
- `type-aliases-package=org.smart.erp.entity` 与源码分包不一致，不要新增顶层 entity 包。
- 文档称 Docker 缺失自动跳过，但测试注解未声明 `disabledWithoutDocker`，跳过不等于通过。
- `AI_API_KEY` 无默认值；占位符只能启动，不能联调助手。
- multi 普通业务仍 503；IM 默认关闭且配置含内网地址；RAG 未交付。

## 其它 reference

- `backend-conventions.md`：分层、注解、命名、事务、状态与库存规则。
- `workflows.md`：各类任务步骤、改动清单与完成报告模板。
- `troubleshooting.md`：症状 → 检查 → 处理。
- `ai-module.md`：AI 模块白名单、上下文、SSE、动作、RAG 边界。
- `prompt-templates.md`：任务提示模板。
