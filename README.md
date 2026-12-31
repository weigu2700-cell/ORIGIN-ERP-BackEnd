<div align="center">

# ORIGIN ERP · 原点智造

**连接订单、物料与现场作业的制造业务系统。**

让销售、计划、采购、仓库与产线围绕同一套单据和业务状态协作。

[![Java 21](https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.1-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MyBatis-Plus](https://img.shields.io/badge/MyBatis--Plus-3.5-009688)](https://baomidou.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![Flyway](https://img.shields.io/badge/Flyway-12-CC0200?logo=flyway&logoColor=white)](https://flywaydb.org/)
[![Spring AI](https://img.shields.io/badge/Spring%20AI-2.0-6DB33F)](https://spring.io/projects/spring-ai)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[产品介绍](#产品介绍) ·
[核心能力](#核心能力) ·
[功能状态](#功能状态) ·
[核心设计](#核心设计) ·
[技术栈](#技术栈) ·
[技术架构](#技术架构) ·
[项目结构](#项目结构) ·
[快速开始](#快速开始) ·
[开发与测试](#开发与测试) ·
[开发路线](#开发路线) ·
[二次开发](#二次开发) ·
[AI-Friendly Development](#ai-friendly-development) ·
[文档导航](#文档导航)

</div>

> **[Kypen ERP](https://github.com/weigu2700-cell/Kypen-ERP) 是原点智造（Origin ERP）的下一代产品。**
>
> Kypen 面向制造企业，正在探索如何让 AI 智能体协助计划员分析缺料影响、比较排产方案，由计划员确认关键变更。项目目前处于早期开发阶段。

---

**关键词 / Keywords**：制造 ERP、开源 ERP、MES、生产管理、BOM、物料需求计划、库存管理、采购管理、销售订单、车间报工、生产执行、Java 21、Spring Boot、MyBatis-Plus、MySQL、Redis、Flyway、WebSocket、Spring AI、Manufacturing ERP, MES, Production Management, Inventory Management, Purchase Order, Sales Order, BOM, Workshop Reporting, Java 21, Spring Boot

> **项目简介**：ORIGIN ERP（原点智造）是可自部署的制造业务系统后端，覆盖销售订单、BOM 与生产计划、采购到货、库存流转、现场报工和待办协同；服务端采用 Java 21、Spring Boot、MyBatis-Plus、MySQL、Redis、Flyway 与 Spring AI。

> **AI Friendly Document**：本项目提供面向 AI Agent / CodeBuddy 的后端开发入口文档 [docs/ai-development.md](docs/ai-development.md)，包含机器可读上下文、任务路由、DO/DON'T 硬规则、排障决策树、验证清单与提示模板；配套项目级 Skill 位于 [.codebuddy/skills/origin-erp-backend-dev/SKILL.md](.codebuddy/skills/origin-erp-backend-dev/SKILL.md)。

## 产品介绍

ORIGIN ERP 是面向制造企业内部协作的开源业务系统，围绕订单驱动的销售、采购、库存和生产执行展开。它把办公室里的计划与审批、仓库里的出入库、产线上的领料和报工连接起来，让业务进度可以沿单据追踪，让库存变化有据可查。

本项目是配套 Web 管理端与移动作业端运行的**后端服务**：统一执行身份权限、单据状态、库存规则与 AI 工具调用，并通过 REST、SSE 与 WebSocket 向客户端提供能力。服务端不负责界面呈现，只维护业务事实与一致性。

待办清单告诉我们需要完成什么，BOM 告诉我们需要哪些物料，但真正困难的是：在有限且不断变化的库存和单据状态中，让每张单据按正确的状态、权限和库存规则推进。

ORIGIN ERP 希望解决这个问题。

用户不必在销售订单、生产计划、采购单和仓库台账之间手工核对，而是通过统一的服务端业务规则管理主数据、单据、库存流水和现场作业，让跨岗位协作建立在同一个事实来源上。

ORIGIN ERP is a self-hostable manufacturing ERP backend that brings sales orders, BOM and production planning, purchasing, inventory, shop-floor reporting, and notifications into one rule-driven workspace.

> [!NOTE]
> ORIGIN ERP 目前持续迭代。单组织（single）模式提供完整业务链路；多组织（multi）模式已接通组织身份与隔离基础设施，但普通业务仍返回 503。AI 查询工具与待确认审批提案已实现基础能力，RAG 与部分 Agent 写入能力仍在开发中。采用前请按企业实际流程验收。

### 产品愿景

ORIGIN ERP 希望建立一条从客户需求到生产执行、再到库存与交付的业务闭环，而不是一组彼此孤立的单据表。

```mermaid
flowchart LR
    A["销售订单"] --> B{"库存与生产需求"}
    B -->|现货| C["库存预留"]
    C --> D["销售出库"]
    B -->|需要生产| E["生产需求与订单"]
    E --> F["BOM 与物料需求"]
    F -->|缺料| G["采购需求与订单"]
    G --> H["采购入库与上架"]
    F --> I["生产领料"]
    H --> I
    I --> J["生产报工与审批"]
    J --> K["成品入库"]
    K --> D
```

最终希望实现这样的使用体验：

- 告诉系统客户需要哪些产品，由销售订单、库存预留和生产需求共同决定交付路径。
- 维护多级 BOM 和版本，由物料需求展开指导采购与备料。
- 当缺料时生成采购需求和采购订单，到货后通过审核与上架进入库存。
- 当产线完成报工与审批时，自动生成成品入库草稿，确认后更新库存。
- 当出入库或预留发生变化时，库存流水始终能解释数量变化来源。
- 当业务人员需要协助时，AI 助手在既有权限范围内查询单据与库存，只准备提案、不替代审批。

这些场景代表项目的长期产品方向，并非当前版本全部已经支持的功能。

---

## 核心能力

| 业务环节       | 当前能力                                           | 协作结果                           |
| -------------- | -------------------------------------------------- | ---------------------------------- |
| 基础资料       | 客户、供应商、物料、仓库、工厂、车间和产线管理     | 单据引用一致的主数据               |
| 销售与交付     | 销售订单、确认与取消、库存预留、销售出库           | 从客户需求追踪到交付执行           |
| BOM 与生产计划 | 多级 BOM、版本及启停、物料需求展开、生产需求与订单 | 将需求转成生产和备料依据           |
| 采购与到货     | 采购需求、采购订单、入库审核与上架                 | 衔接缺料采购和到货入库             |
| 生产执行       | 订单下达、开工、领料、报工、审批及成品入库         | 现场作业回到订单和库存记录         |
| 库存追踪       | 在库、预留、可用数量及库存流水                     | 查询数量及其变化来源               |
| 待办协同       | 业务通知、未读收件箱、实时提醒与通知模板           | 将下一步工作送达有权限的处理人     |
| 业务助手       | AI 对话、库存及单据查询、待确认的采购审批提案      | 在现有权限范围内查询和辅助处理业务 |

### 三端如何协作

| 仓库                                                                 | 产品职责                           | 主要使用场景                               |
| -------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------ |
| **当前仓库：Service**                                                | 统一业务规则、身份权限、数据与接口 | 服务部署、业务扩展、系统集成和数据库维护   |
| [Web 管理端](https://github.com/weigu2700-cell/ORIGIN-ERP--FrontEnd) | 业务管理与跨岗位协同               | 主数据、订单、计划、审批、查询和运营工作台 |
| [Mobile 作业端](https://github.com/weigu2700-cell/ORIGIN-ERP-Moblie) | 手机和 PDA 现场操作                | 扫码、库存查询、领料、报工与出入库         |

Web 与移动端共享后端账号、权限和业务数据。移动端是员工现场作业入口；小程序构建目标服务于这一场景，对外客户订货商城另行规划。

### 功能状态

| 功能 | 当前状态 |
| --- | --- |
| 用户认证、角色与菜单权限 | 已实现 |
| 客户、供应商、物料、仓库等主数据 | 已实现 |
| 销售订单、确认/取消、库存预留 | 已实现 |
| 销售出库与库存流水 | 已实现 |
| 多级 BOM、版本与物料需求展开 | 已实现 |
| 生产需求、生产订单、下达与领料 | 已实现 |
| 生产报工、审批与成品入库草稿 | 已实现 |
| 采购需求、采购订单、入库审核与上架 | 已实现 |
| 在库/预留/可用量查询 | 已实现 |
| 业务通知、收件箱与 WebSocket 提醒 | 已实现 |
| 员工实时聊天（IM） | 已实现基础能力，默认关闭 |
| 单组织自部署（single） | 已实现，默认运行方式 |
| 多组织身份与隔离基础设施（multi） | 已实现基础能力，普通业务返回 503 |
| AI 对话、只读查询工具与采购审批提案 | 已实现基础能力，需真实模型凭据 |
| 知识库检索（RAG） | 开发草稿，未接入主链路 |
| AI 业务直接写入能力 | 计划中 |
| 客户订货商城、表单配置 | 计划中 |
| 平台运维 UI、跨节点 WebSocket 投递 | 未交付 |

---

## 核心设计

### 菜单与权限下发

菜单由后端配置并随当前用户会话下发，前端据此动态注册路由；接口权限由 Spring Security 与服务端权限码校验，页面入口可见不等于允许操作。

- 用户、角色、菜单与权限由 `system` 模块统一管理。
- 登录后返回当前用户可访问菜单，客户端不硬编码业务入口。
- 权限码写在 Service 接口，客户端不能绕过服务端校验。

### 单据与库存分离

ORIGIN ERP 将业务单据、库存记录和现场执行安排作为不同对象管理。

- **业务单据**：销售订单、采购订单、生产订单等，承载业务状态与流转。
- **库存记录**：在库量、预留量、可用量与库存流水，解释数量变化来源。
- **执行安排**：领料、报工、成品入库草稿等，连接现场作业与单据状态。

一张销售订单可以独立于库存操作存在，也可以通过预留、出库和库存流水形成完整交付链路。

```mermaid
erDiagram
    USER ||--o{ SALES_ORDER : owns
    SALES_ORDER ||--o{ SALES_DELIVERY : contains
    SALES_DELIVERY ||--o{ MATERIAL_STOCK : reserves
    PRODUCTION_ORDER ||--o{ PRODUCTION_PICKING : contains
    PRODUCTION_ORDER ||--o{ PRODUCTION_REPORT : contains
    PRODUCTION_REPORT ||--o{ FINISH_WAREHOUSING : generates
    PURCHASE_ORDER ||--o{ PURCHASE_IN_STOCK : contains
    MATERIAL_STOCK ||--o{ STOCK_TRANSACTION : records
```

这种设计使单据在库存安排变化时保持独立身份，而不是通过删除和重新创建单据来调整业务进度。

### 约束驱动的业务流转

ORIGIN ERP 的业务流转以确定性规则为准，权限、状态和库存边界在服务端集中校验。

#### Hard Constraints

必须满足的业务约束：

- 单据状态只能按既有状态机推进，客户端不能跳过确认或审批。
- 可用库存 = 在库量 − 预留量，预留与出库分别记录。
- 实际库存变化发生在确认入库/出库时，而不是生成草稿时。
- 权限来自已验证的 JWT 与用户角色，客户端不能指定组织或数据库。
- 跨表写操作必须在同一事务内完成，单据与库存变化不能拆分。
- 并发敏感路径使用 Redisson 锁，避免重复审核或超量占用。

#### 未来增强方向

当前文档已明确的后续工作包括：跨组织业务联调、旧单号计数接管、连接预算与备份恢复验收、自动建库、平台运维 UI、连接池热轮换和跨节点 WebSocket 投递。这些能力属于多租户正式开放与部署维护阶段，不代表当前交付。

需求展开、库存计算与状态校验由确定性业务逻辑负责，LLM 不能作为判断业务正确性的唯一依据。

### AI 助手边界

AI 助手（业务助手）在现有权限模型之上提供查询与辅助操作能力。

- 普通对话只加载显式注册的只读查询工具。
- 流式对话额外加载采购审批提案工具，先返回 `ACTION` 事件，用户确认后由领域服务执行。
- 工具通过 `ToolExecutionSupport` 恢复用户/租户上下文，复用业务 Service 的 RBAC。
- 待确认动作写入 Redis，带有效期与版本校验，最终执行仍在领域服务中完成。
- RAG 与知识库检索仍处于草稿阶段，不应视为当前交付能力。

### 并发与可靠性

业务接口和 AI 助手都需要保证操作正确、可控且能处理异常：

- **事务一致性**：单据、库存与流水在同一事务边界内处理，跨表写不拆分。
- **用户隔离**：身份来自可信会话或执行上下文，用户与组织边界由后端维护。
- **重复提交**：重复确认、重复审核与库存不足等场景需要测试覆盖。
- **动作有效期**：AI 待确认动作保存在 Redis，确认时校验用户、有效期和业务版本，超时后需要重新发起。

---

## 技术栈

### 后端（本仓库）

| Technology | Purpose |
| --- | --- |
| Java 21 | 后端开发语言 |
| Spring Boot 4.1 | HTTP API、依赖注入与自动配置 |
| Spring Security + JWT | 认证、授权与组织上下文 |
| MyBatis-Plus 3.5 | ORM、CRUD 与条件构造 |
| MySQL 8.x | 关系型数据存储 |
| Redis / Redisson | 缓存、通知 Pub/Sub 与分布式锁 |
| Flyway 12 | 数据库版本管理 |
| Spring WebSocket | 实时通知 `/ws/notification` |
| Spring AI 2.0 | 模型调用、工具注册与对话记忆 |
| FastExcel | 导入导出 |
| AWS S3 SDK | IM 附件存储（可选） |
| Maven Wrapper | 构建与运行 |
| JUnit / Testcontainers | 自动化测试与数据库集成测试 |

### 客户端

| Project | Purpose |
| --- | --- |
| [Web 管理端](https://github.com/weigu2700-cell/ORIGIN-ERP--FrontEnd) | 业务管理、审批、查询与运营工作台 |
| [Mobile 作业端](https://github.com/weigu2700-cell/ORIGIN-ERP-Moblie) | 扫码、库存查询、领料、报工与出入库 |

---

## 技术架构

ORIGIN ERP 采用模块化单体架构（Modular Monolith）。

服务端负责业务规则、身份权限、数据持久化、AI 工具执行与需求展开/库存计算；Web 与移动端复用同一套后端 API。

```mermaid
flowchart TD
    User["User"] --> Web["Web Admin"]
    User --> Mobile["Mobile / PDA"]

    subgraph Clients
        Web
        Mobile
    end

    Web --> API["Spring Boot API"]
    Mobile --> API

    subgraph Backend
        API --> Security["JWT / Security"]
        API --> Services["Business Services"]
        Services --> Protocols["Service / Mapper"]
        Protocols --> Repositories["MyBatis-Plus Repositories"]
        Services --> Rules["Inventory & Demand Rules"]

        AI["AI Assistant"] --> Gateway["Spring AI Gateway"]
        AI --> Tools["Tool Executor"]
        Tools --> Handlers["Query / Action Handlers"]
        Handlers --> Services
    end

    Gateway --> LLM["LLM Provider"]
    Repositories --> DB[("MySQL")]
    Services --> Cache[("Redis / Redisson")]
    API --> WS["WebSocket /ws/notification"]
```

### 架构原则

- 按业务职责划分模块，业务能力归模块所有。
- HTTP API 与 AI Tool Handler 复用同一套业务 Service。
- Controller 负责校验与响应，Service 承载业务、权限与事务。
- Repository 负责数据访问，不自行提交事务。
- 需求展开与库存计算与数据库持久化分离，保持规则可测试。
- AI 工具链与模型供应商协议解耦，业务规则不依赖 LLM。
- 用户身份、组织边界和业务权限由可信后端维护。
- 避免没有实际业务需求的抽象与基础设施。

---

## 项目结构

```text
origin-erp-service/
├── src/main/java/org/smart/erp/
│   ├── common/          # Result、异常、JWT/CurrentUser、Redis、WebSocket、配置
│   ├── system/          # 登录、用户、角色、权限、菜单
│   ├── tenant/          # 组织身份、数据源路由、Flyway 与租户隔离
│   ├── master/          # 客户、供应商、物料、工厂、仓库、车间、产线
│   ├── sales/           # 销售订单、确认/取消、销售出库
│   ├── purchase/        # 采购需求、采购订单、入库审核与上架
│   ├── production/      # BOM、生产需求、生产订单、领料、报工
│   ├── inventory/       # 材料库存、流水、成品入库
│   ├── eip/             # 通知、收件箱、WebSocket 推送
│   ├── ai/              # 对话、查询工具、待确认动作、RAG 草稿
│   └── im/              # 员工实时聊天，默认关闭
├── src/main/resources/
│   ├── application.yaml
│   ├── application-tenant-verification.yaml
│   ├── db/migration/    # single Flyway 增量脚本
│   └── mapper/          # 复杂 SQL
├── sql/bootstrap/       # 空库 schema、seed-dev 与 verify
├── docs/                # 开发、AI、租户、IM 与迁移文档
├── .codebuddy/skills/origin-erp-backend-dev/
│   ├── SKILL.md
│   └── references/      # 后端开发详细参考
├── application-im.yaml  # IM 可选配置，默认不加载
├── pom.xml
├── mvnw / mvnw.cmd
└── README.md
```

### 后端模块职责

| Module | Responsibility |
| --- | --- |
| `api` / `controller` | HTTP 路由、参数校验、权限声明与响应映射 |
| `system` | 认证、用户、角色、菜单与权限 |
| `tenant` | 组织身份、平台/租户数据源、路由与迁移生命周期 |
| `master` | 主数据与生产组织资料 |
| `sales` / `purchase` | 销售、采购单据及业务状态 |
| `production` / `inventory` | BOM、生产执行、库存与流水 |
| `eip` | 通知发布、收件箱与实时推送 |
| `ai` | 对话、工具白名单、确认动作与 RAG 草稿 |
| `im` | 员工实时聊天，默认关闭 |
| `common` | `Result`、异常、安全、缓存、序列与公共配置 |

详细的开发约定见 [AI Friendly Document](docs/ai-development.md) 与 [开发与部署参考](docs/development.md)。

---

## 快速开始

### 环境要求

请确保本地已经安装：

- JDK 21
- MySQL 8.x（更高版本可用，Flyway 可能有版本警告）
- Redis
- Python 3 与 MySQL 客户端（数据库初始化脚本需要）
- Docker（隔离数据库回归测试需要）

以下命令假设你已经获取完整项目，并位于项目根目录。

### 1. 初始化开发数据库

以下入口仅用于独立的空开发库 `smart-erp`，按顺序创建表、导入权限/菜单/开发管理员并校验：

```bash
python3 sql/bootstrap/run.py schema -h127.0.0.1 -uroot -p
python3 sql/bootstrap/run.py seed-dev -h127.0.0.1 -uroot -p
python3 sql/bootstrap/run.py verify -h127.0.0.1 -uroot -p
```

开发账号为 **`admin` / `OriginDev@123`**，仅在显式执行开发 seed 后存在。重跑 seed 保留已有密码；schema 入口不能在已有业务库重跑。生产环境由部署方建立自己的管理员，完整步骤见 [数据库初始化](sql/bootstrap/README.md)。

多租户新库与旧库接管使用 [逐库 Flyway 入口](docs/plans/tenancy-t3-flyway.md)，不要套用上述固定库名脚本。

### 2. 配置并启动服务

默认配置位于 `src/main/resources/application.yaml`。连接地址、密码和密钥应使用本地环境或外部配置覆盖：

```bash
export SPRING_DATASOURCE_URL='jdbc:mysql://localhost:3306/smart-erp?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false&allowPublicKeyRetrieval=true'
export SPRING_DATASOURCE_USERNAME='root'
export SPRING_DATASOURCE_PASSWORD='<database-password>'
export SPRING_DATA_REDIS_HOST='127.0.0.1'
export SPRING_DATA_REDIS_PORT='6379'
export JWT_SECRET='<saved-base64-secret>'
export AI_API_KEY='<model-api-key>'
./mvnw spring-boot:run
```

`JWT_SECRET` 可通过 `openssl rand -base64 32` 生成一次并保存，解码后至少 32 字节；环境重启保持同一密钥。`AI_API_KEY` 无默认值，本地只为编译/启动冒烟时可使用 `placeholder`，调用助手需要真实可用凭据。模型地址及模型名按实际服务配置，见 [开发与部署参考](docs/development.md#配置)。

启动后可以访问：

```text
http://localhost:8080
http://localhost:8080/swagger-ui.html
http://localhost:8080/v3/api-docs
```

### 3. 接入客户端并核对业务

按 [Web 启动说明](https://github.com/weigu2700-cell/ORIGIN-ERP--FrontEnd#本地运行) 或 [移动端启动说明](https://github.com/weigu2700-cell/ORIGIN-ERP-Moblie#本地运行) 配置相同后端。首次进入后可按以下顺序核对：

1. 登录并确认组织和账号，检查用户、角色与菜单。
2. 建立物料、仓库及需要的客户、供应商、BOM 等主数据。
3. 用独立测试单据走通采购入库、领料、报工或销售出库，核对状态、权限和库存流水。
4. 使用不同岗位账号检查操作范围，在目标手机/PDA 上检查现场流程。

### 4. 配置 AI 模型（可选）

如果需要体验业务助手，请在环境变量中配置真实 `AI_API_KEY`。模型地址、模型名和 embedding 配置位于 `application.yaml`，实际值以使用的模型服务为准。请勿将真实 API Key 提交到 Git 仓库。

> [!IMPORTANT]
> 当前项目主要用于本地开发与业务验收。生产部署前应通过环境变量注入数据库、Redis、JWT 与 AI 凭据，配置 HTTPS、反向代理、请求限制、WebSocket 升级与备份。不要将开发环境直接作为面向公众的生产服务。

更完整的配置与部署说明见 [开发与部署参考](docs/development.md)。

---

## 开发与测试

### 后端测试

```bash
./mvnw clean compile
./mvnw test
./mvnw clean package
```

数据库与隔离回归（需要 Docker）：

```bash
python3 sql/bootstrap/test_seed.py
python3 sql/platform/test_tenants.py
```

单元测试、数据库集成测试与真实业务验收分别记录。缺少 Docker 或集成环境造成的跳过不能作为隔离验收通过；模型桩测试不替代实际模型联调。

### 前端检查

前端与移动端代码不在本仓库，分别在对应仓库执行单元测试与构建：

```bash
# Web 管理端
npm run test:unit -- --run

# 移动端
npm run test:run
```

### 测试原则

ORIGIN ERP 重视业务行为正确性，而不仅仅是代码覆盖率。测试重点包括：

- 状态机与权限边界。
- 库存预留、在库、可用量与流水一致性。
- 跨表写事务与回滚。
- 并发审核与重复提交。
- AI 工具白名单、上下文恢复与待确认动作。
- SSE 事件契约与对话归属。
- 多租户身份与隔离边界。
- 前后端 API 契约与 OpenAPI 定义。

---

## 开发路线

### Phase 1 — Application Foundation

- [x] 前后端基础架构与三端协作边界
- [x] 用户认证、角色、菜单与权限
- [x] 客户、供应商、物料、仓库等主数据
- [x] 工作台与业务通知
- [x] 工程目录与模块职责整理

### Phase 2 — Business Foundation

- [x] 销售订单、确认/取消与库存预留
- [x] 销售出库与库存流水
- [x] 多级 BOM、版本与物料需求展开
- [x] 生产需求、生产订单、领料与报工
- [x] 成品入库草稿与确认入库
- [x] 采购需求、采购订单、入库审核与上架
- [x] 库存预留与可用量约束校验

### Phase 3 — Collaboration & Realtime

- [x] 业务通知、未读收件箱与通知模板
- [x] WebSocket 实时提醒
- [x] 员工实时聊天（IM）基础能力，默认关闭
- [x] IM 附件与扫描服务配置入口
- [ ] 跨节点 WebSocket 投递
- [ ] 平台运维 UI

### Phase 4 — Multi-tenancy & Isolation

- [x] 组织身份与登录链路
- [x] 平台库/租户库数据源路由
- [x] 逐库 Flyway 与基线迁移
- [x] Redis、通知与 AI 的租户隔离基础
- [ ] 普通业务在 multi 模式开放
- [ ] 跨组织业务联调
- [ ] 旧单号计数接管
- [ ] 连接预算与备份恢复验收

### Phase 5 — AI & Product Extensions

- [x] AI 对话与只读查询工具
- [x] 采购审批提案与用户确认
- [x] 对话记忆与会话归属校验
- [ ] AI 业务直接写入能力
- [ ] 知识库检索（RAG）接入主链路
- [ ] 现场作业可靠性与部署维护增强
- [ ] 客户订货商城
- [ ] 表单配置
- [ ] 生产环境部署与真实用户反馈

---

## 二次开发

ORIGIN ERP 希望为制造企业开发者、全栈工程师和 AI Agent 开发者提供一个清晰、可理解、可扩展的业务后端基础。

你可以基于现有架构探索：

- Manufacturing ERP Development。
- MES & Production Execution。
- Inventory & Stock Flow Systems。
- Agent-assisted Business Operations。
- Native Tool Calling with RBAC。
- Multi-tenant SaaS ERP。
- Java 21 / Spring Boot Modular Monolith。

### 工程文档

开始开发之前，建议阅读以下文档。

| Document | Description |
| --- | --- |
| [AI Friendly Document](docs/ai-development.md) | 权威开发入口、模块地图、任务路由、DO/DON'T 与验证清单 |
| [开发与部署参考](docs/development.md) | 配置、接口、缓存、通知、AI 与发布细节 |
| [数据库初始化](sql/bootstrap/README.md) | 单组织 seed、默认账号、执行顺序与验收 |
| [Flyway 与租户维护](docs/plans/tenancy-t3-flyway.md) | 新库开通、旧库接管、逐库升级与失败恢复 |
| [缓存与异步隔离](docs/plans/tenancy-t4-isolation.md) | Redis、通知、WebSocket、AI 的组织边界 |
| [AI 模块](docs/ai-architecture.md) | 工具、确认动作、对话记忆和当前范围 |

### 扩展业务模块

二次开发从现有单据、权限和库存模型起步，不另建一套账号，也不绕过领域服务直接写业务表：

1. 先确定业务归属模块：主数据 `master`、销售 `sales`、采购 `purchase`、生产 `production`、库存 `inventory`、协同 `eip`、AI `ai`。
2. 沿 `controller → service → mapper → entity` 扩展；请求/响应分别使用 `*Dto` / `*Vo`，权限码放在 Service 接口，跨表写操作使用事务。
3. 表结构变化新增 Flyway 版本；已执行脚本不可改写，平台库、租户库与 single 库分轨维护。
4. 保留状态机与库存边界：可用量 = 在库 − 预留，实际出入库由确认动作触发，AI 只准备提案、不替代审批。
5. 用 `./mvnw test`、`./mvnw clean package` 和本机 API 冒烟验证。需要 AI 协同开发时先读 [AI Friendly Document](docs/ai-development.md)。

### 扩展 AI 工具

新的 AI 工具应遵循现有 Tool Calling 与业务依赖边界。

推荐开发流程：

1. 明确工具需要提供的业务能力，判断是只读查询还是待确认动作。
2. 检查现有领域 Service 与权限码，优先复用已有业务方法。
3. 定义工具参数与校验规则，避免接收客户端传来的 userId。
4. 实现 Tool Handler，通过 `ToolExecutionSupport` 恢复用户/租户上下文。
5. 注册到 `AiQueryTools` 或 `AiActionTool` 白名单。
6. 为动作工具保留 Redis TTL、Jackson 类型信息与用户确认流程。
7. 验证异常处理、权限、业务结果与 SSE 契约。
8. 执行相关测试与全量回归。

避免在 Tool Handler 中直接编写数据库查询或重复实现已有业务规则。

### 扩展权限与菜单

新增业务功能时，在 `system` 模块配置菜单与权限码。菜单决定页面入口，权限码决定接口操作；前端根据服务端下发的菜单注册路由，实际操作仍由 Service 接口的 `@PreAuthorize` 与领域服务校验。

- 权限码建议沿用 `<域>:<资源>:<动作>` 风格，例如 `sales:order:confirm`。
- 菜单中的 `component` 指向前端 views 路径，由前端解析，不决定权限。
- 不要通过隐藏菜单代替服务端权限校验。

---

## AI-Friendly Development

ORIGIN ERP 提供面向 Coding Agent 和 AI 辅助开发的项目文档。

项目不仅希望方便开发者阅读，也希望 AI 能够快速理解：

- 项目正在解决什么问题。
- 哪些功能已经实现，哪些仍在开发。
- 核心业务规则是什么。
- 各模块应该承担什么职责。
- 如何安全地扩展现有功能。
- 如何验证代码修改的正确性。

### AI Friendly Document

[docs/ai-development.md](docs/ai-development.md) 是项目级 AI 辅助开发入口。

其中包含：

- 机器可读 `AI_CONTEXT` 摘要。
- 按用户意图跳转的任务路由表。
- DO/DON'T 硬规则。
- 模块地图与分层约定。
- 新增接口、库存变更、AI 工具、Flyway 迁移等任务配方。
- 启动/编译排障决策树。
- Definition of Done 验证清单。
- 可直接复制的提示模板。

### Agent Skill

项目提供 `origin-erp-backend-dev` Skill，用于帮助支持 Agent Skills 的工具理解并扩展后端。

```text
.codebuddy/
└── skills/
    └── origin-erp-backend-dev/
        ├── SKILL.md
        └── references/
```

查看 [Origin ERP Backend Development Skill](.codebuddy/skills/origin-erp-backend-dev/SKILL.md)。

Skill 包含：

- 项目架构导航与任务路由。
- 后端分层、命名、事务与库存规则。
- 新增接口、AI 工具、数据库迁移等详细工作流。
- 启动/编译/测试排障表。
- 代码审查与验证流程。
- 可直接使用的提示模板。

在支持 Agent Skills 的 Coding Agent 中，可以通过项目级 Skill 发现机制加载，或者明确指定对应的 `SKILL.md` 文件。

例如：

```text
Use the origin-erp-backend-dev skill.

Read docs/ai-development.md and the relevant backend conventions.

Implement a sales order confirm API using the existing service layer,
permission rules, transaction boundary, and OpenAPI conventions.

Preserve the state machine, stock boundaries, and user isolation.

Run the relevant tests and report the changes.
```

也可以使用中文描述需求：

```text
使用 origin-erp-backend-dev Skill。

阅读 docs/ai-development.md、后端约定和现有采购订单实现。

基于现有 Service 层为销售订单增加确认接口。

复用现有权限码和事务边界，保持状态机、库存规则与用户隔离不变。
完成后运行相关测试，并报告修改内容及验证结果。
```

AI 辅助开发应遵循现有工程规范，而不是自行引入新的架构或改变核心业务语义。

---

## Contributing

欢迎通过 Issue 或 Pull Request 讨论问题、改进功能和完善文档。

在提交修改之前，请遵循以下原则：

1. 阅读 AI Friendly Document、架构与业务规则。
2. 优先复用现有模块，沿 `controller → service → mapper → entity` 扩展。
3. 保持文件命名与工程规范一致，注意大小写敏感包。
4. 避免不必要的依赖和抽象。
5. 不擅自改变公开 API 契约与 SSE 事件契约。
6. 不修改已经应用的数据库迁移。
7. 为新增业务行为提供必要的测试。
8. 保持用户隔离、事务与库存一致性。
9. 执行相关静态检查与回归测试。
10. 明确说明改动范围、设计选择和已知限制。

对于涉及多租户、AI 工具、库存规则、数据库结构或核心业务规则的重大改动，建议先通过 Issue 讨论设计方案。

---

## Security

ORIGIN ERP 涉及企业业务数据、用户权限、认证会话和 AI 模型调用，因此安全性是项目的重要工程约束。

请勿在公开 Issue、Pull Request 或日志中包含：

- 用户密码或 Session Token。
- API Key、数据库凭证或 JWT 密钥。
- 客户、供应商、物料与订单数据。
- 内部网络地址与未脱敏的业务截图。
- 其他敏感个人信息或企业数据。

启用 IM 前应清理 `application-im.yaml` 中硬编码的内网开发地址；生产环境必须通过环境变量覆盖数据库、Redis、JWT 与 AI 凭据。

当前项目处于开发阶段，不建议未经安全审查直接部署为公开生产服务。

发现安全问题时，请避免公开可直接利用的敏感细节，并通过仓库维护者提供的适当渠道报告。

---

## Keywords

Manufacturing ERP · Open Source ERP · MES · Production Management ·
BOM · Material Requirement Planning · Inventory Management ·
Purchase Order · Sales Order · Sales Delivery · Workshop Reporting ·
Production Execution · Stock Flow · Shop-floor Reporting ·
Java 21 · Spring Boot · MyBatis-Plus · MySQL · Redis · Flyway ·
WebSocket · Spring AI · Agent Skills · AI-Friendly Documentation

---

## License

本仓库采用 [MIT License](LICENSE)。提交 [问题反馈](https://github.com/weigu2700-cell/ORIGIN-ERP-BackEnd/issues) 时，请提供模块、角色、复现步骤与相关日志；提交前请移除账号凭据与企业数据。

---

<div align="center">

### ORIGIN ERP · 原点智造

**让订单、物料与现场作业围绕同一套业务事实协作。**

Make manufacturing work traceable.

如果这个项目对你有帮助，欢迎 Star，关注项目的后续发展。

</div>
