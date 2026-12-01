---
name: origin-erp-backend-dev
description: "该技能用于 origin-erp-service 后端的实现、修改、排错、测试与文档工作，包括新增 REST 接口、Service/Mapper、数据库迁移、AI 工具与动作、启动排障和验证。涵盖 Java 21、Spring Boot 4、MyBatis-Plus、MySQL、Redis、Flyway、WebSocket、Spring AI、ERP、MES 等关键词。This skill should be used when working on backend code in this repository."
---

# Origin ERP Backend Dev

## Overview

提供本仓库后端开发的详细入口规则、分层参考、任务工作流和验证流程。目标是在模块边界、权限、事务、库存、迁移与 AI 工具注册上保持与现有代码一致，避免 AI 重复探索或误改。

## 何时使用

在以下请求中触发本技能：

- 新增或修改 REST 接口、Controller、Service、Mapper、Entity、DTO、VO。
- 修改订单状态、库存预占/释放、出入库、报工、BOM 或采购审核。
- 新增 AI 查询工具、动作工具、SSE 事件或待确认提案。
- 增加表字段、Flyway 迁移、租户/平台库变更。
- 后端启动失败、编译失败、测试失败排障。
- 后端开发文档、AI Friendly Document 或 Skill 本身维护。

## 任务路由

| 用户意图 | 主参考 | 必做验证 |
| --- | --- | --- |
| 新增/修改接口 | `references/workflows.md` §1 | compile + 相关单测 + OpenAPI |
| 状态/库存变更 | `references/workflows.md` §2 | 状态非法、库存不足、重复提交测试 |
| AI 工具/动作 | `references/ai-module.md` | 白名单、上下文、SSE、Redis 动作 |
| 数据库变更 | `references/workflows.md` §4 | 新 Flyway 版本 + 迁移说明 |
| 启动/编译失败 | `references/troubleshooting.md` | 日志、端口、环境变量、注解处理 |
| 代码风格/分层 | `references/backend-conventions.md` | 对比同构文件 |
| 提示词/任务模板 | `references/prompt-templates.md` | 先读 AI Friendly Document |

## 先读顺序

1. `docs/ai-development.md`：AI Friendly Document，权威入口与任务路由。
2. `docs/development.md`：配置、接口、缓存、通知、部署细节。
3. `docs/ai-architecture.md`：AI 对话/工具/动作/SSE 边界。
4. `README.md` 与 `sql/bootstrap/README.md`：启动、账号、数据库初始化。
5. `references/quick-reference.md`：一页速查。
6. 按任务类型加载下节列出的详细参考，不要一次加载全部。

## 标准工作流

### Step 1：输出改动清单

修改前先输出，不要跳过：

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

### Step 2：定位

- 用文件名和内容搜索定位同模块已有实现，优先复制同构结构。
- 记录权限码、实体表名、DTO/VO 命名、现有测试位置。
- 不猜测包路径；注意 `master/dto/FactoryDTO`、`system/Enum` 等大小写敏感包。
- 遇到 AI 模块时，先确认真实实现不在 0 字节空壳文件中。

### Step 3：修改

- 沿 `controller → service 接口 → service 实现 → mapper → entity` 分层。
- 权限注解放 Service 接口，使用精确权限码；跨表写用 `@Transactional`。
- 请求 DTO 用 `*AddDto/*UpdateDto/*PageDto`，响应用 `*Vo`；统一 `Result` 与 `BusinessException`。
- 状态切换校验当前状态；库存可用量按“在库 − 预留”；实际出入库只在确认动作触发。
- 表结构变化新增 Flyway 版本，不改写已执行脚本。
- AI 工具须在 `AiQueryTools` / `AiActionTool` 显式注册，复用领域 Service 的 RBAC 和 `ToolExecutionSupport` 上下文。
- 不把 `multi` 普通业务、IM、RAG 当作已完整交付。

### Step 4：验证

按顺序执行并记录结果：

```bash
./mvnw clean compile
./mvnw test
./mvnw clean package
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/v3/api-docs
```

- 启动必须设置 `AI_API_KEY`；`placeholder` 只能用于编译/启动，不能验证助手。
- Docker 不可用时，集成测试跳过不等于通过。
- 检查无新增密钥、无改写迁移历史、无绕过权限、无缺失测试。

### Step 5：报告

```text
## 完成报告
- 改动摘要：
- 验证结果：compile / test / package / curl
- 风险与未决项：
```

## 核心规则速览

| DO | DON'T |
| --- | --- |
| 先搜索同构代码 | 不凭空新建同构类 |
| 权限注解放 Service 接口 | 不在 Controller 自行判断权限 |
| 业务操作走领域 Service | 不直接 UPDATE 业务表 |
| 跨表写加事务 | 不把状态与库存拆成非原子操作 |
| 新增 Flyway 版本 | 不改写已执行脚本 |
| AI 工具显式注册 | 不绕过白名单和 RBAC |
| 生产配置用环境变量 | 不提交密码、JWT、API Key、内网地址 |
| 以实际运行结果为验证 | 不把测试跳过视为通过 |

## 防护规则

- 不修改 `application-im.yaml` 中硬编码内网地址，除非用户明确要求。
- 不把 `ai/assistant/service/impl/AiAssistantServiceImpl.java` 当真实实现；真实文件在 `ai/service/impl/`。
- 不新增顶层 `org.smart.erp.entity` 包；源码按模块分包。
- 不在 macOS 上用大小写不一致的 import 覆盖 `FactoryDTO` / `Enum` 路径。
- 不将 `type-aliases-package=org.smart.erp.entity` 当作新增顶层实体包的依据。
- 不提交生产密码、JWT 密钥、API Key 或内网地址。
- 不把 multi 业务 503、IM 默认关闭、RAG 草稿写成当前完整交付。

## 参考资源

- `docs/ai-development.md`：AI Friendly Document，权威入口、任务路由和验证清单。
- `references/quick-reference.md`：模块、命令、环境变量与陷阱的一页速查。
- `references/backend-conventions.md`：分层、注解、命名、事务、状态与库存规则详解。
- `references/workflows.md`：新增接口、状态/库存、AI 工具、迁移、测试的详细工作流。
- `references/troubleshooting.md`：启动、编译、测试、数据库、AI 调用的排障表。
- `references/ai-module.md`：AI 目录、白名单、上下文恢复、SSE、动作与 RAG 边界。
- `references/prompt-templates.md`：可直接复制的任务提示模板。

加载原则：默认只读 AI Friendly Document 与 quick-reference；按任务类型再加载一个详细参考，避免上下文膨胀。

## 迭代

发现技能规则与源码行为不一致时，先确认源码，再更新 AI Friendly Document 与对应 reference；更新后重新运行结构校验。
