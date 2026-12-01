# AI 模块详解

## 1. 目录与职责

```text
ai/
├── controller/       对话、消息、聊天与动作确认接口
├── request/          请求参数
├── result/           HTTP、SSE、工具与审批提案返回值
├── service/          服务接口
│   └── impl/         服务实现与标题生成
├── persistence/      对话/消息实体、状态和 Mapper
├── config/           系统提示词、工具白名单、RAG 配置
├── tool/
│   ├── query/        只读 ERP 查询工具
│   └── action/       采购审批提案与待办草稿
└── rag/              文档与片段模型、Mapper 草稿
```

真实实现：`src/main/java/org/smart/erp/ai/service/impl/AiAssistantServiceImpl.java`。
空壳文件：`src/main/java/org/smart/erp/ai/assistant/service/impl/AiAssistantServiceImpl.java`（0 字节，不要修改）。

## 2. 工具白名单

- `ai/config/AiQueryTools.java`：注册只读查询工具；普通对话只加载这些工具。
- `ai/config/AiActionTool.java`：注册写/审批类动作工具；仅流式对话额外加载。
- 已注册的工具包括 `InventoryTool`、`SalesQueryTool`、`ProductionQueryTool`、`PurchaseQueryTool`、`NotificationQueryTool` 与 `PurchaseWriteTool`。
- 新工具必须显式登记，否则模型无法调用。

## 3. 上下文与权限

- 工具通过 `ToolExecutionSupport` 恢复租户/用户上下文。
- 复用领域 Service 的 RBAC，不在工具里拼 SQL 绕过权限。
- 对话归属在 Service 层验证；归档会话仍可读历史，但写入用户消息前拒绝继续发送。
- 普通与流式入口共用同一校验。

## 4. SSE 契约

- 接口：`POST /ai/assistant/chat` 返回普通 `Result`；`POST /ai/assistant/chat/stream` 返回 `text/event-stream`。
- 请求字段：`conversationId`、`message`。
- SSE 事件字段：`type`、`content`。
- 事件类型：`CONTENT`、`TITLE`、`ACTION`、`ERROR`。
- 不把 SSE 包进 `Result`。

## 5. 对话记忆与历史

- Spring AI JDBC `ChatMemory` 保存模型上下文。
- `ai_conversation`、`ai_message` 保存前端可见历史。
- single 用数字会话 ID；multi 用编码的租户/用户/会话 ID。
- 新增/修改会话逻辑时保持归属校验和 ID 编码规则。

## 6. 待确认动作

- 模型只准备提案，不直接执行审批。
- 提案写 Redis，TTL 10 分钟。
- `AiPendingAction` 必须保留 Jackson 类型信息，避免反序列化成 Map 后确认失败。
- 确认时校验用户、有效期和业务版本，使用 Redis 锁防重复执行。
- 最终业务动作由领域服务执行。

## 7. RAG 边界

- `rag/` 目前只有 `RagConfig.java`、`RagDocument`/`RagChunk` 和 Mapper。
- 没有上传、切分、检索服务；README 明确标注 RAG 处于开发草稿阶段。
- 不要把 RAG 写成已接入主链路。

## 8. AI 开发检查

- [ ] 工具已注册到正确白名单。
- [ ] 上下文恢复与 RBAC 复用未变。
- [ ] SSE 字段、事件类型、请求字段未变。
- [ ] 待确认动作保留类型信息、TTL 与二次校验。
- [ ] 未修改 0 字节空壳文件。
- [ ] RAG 仍按草稿边界描述。
- [ ] 模型桩测试通过；真实模型联调单独记录。
