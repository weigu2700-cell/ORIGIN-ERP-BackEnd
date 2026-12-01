# 提示模板

所有模板都要求先读权威入口 `docs/ai-development.md`（AI Friendly Document）和本技能 `SKILL.md`。复制后按实际任务替换括号内容。

## 1. 新增/修改接口

```text
先读 docs/ai-development.md 和 .codebuddy/skills/origin-erp-backend-dev/SKILL.md。
在 [模块] 新增/修改 [接口描述]：
1. 搜索同构接口并输出改动清单；
2. 权限码沿用 [模块]:* 风格，注解放 Service 接口；
3. [状态/库存/事务约束]；
4. 补 Service 单测和 OpenAPI 注解；
5. 运行 ./mvnw clean compile 与相关测试，报告结果。
```

## 2. 状态或库存变更

```text
先读 docs/ai-development.md §5.2 和 references/backend-conventions.md。
处理 [订单/库存场景]：
1. 找到状态枚举与现有流转方法；
2. 按在库 − 预留计算可用量，草稿与确认分离；
3. 并发敏感路径复用 Redisson 锁，事务覆盖单据与库存；
4. 补库存不足、重复确认、权限不足、状态非法测试；
5. 报告验证结果。
```

## 3. 新增 AI 工具

```text
先读 docs/ai-development.md §5.3 和 references/ai-module.md。
新增 [只读查询/审批提案] 工具：
1. 放入正确目录并注册到 AiQueryTools / AiActionTool；
2. 通过 ToolExecutionSupport 恢复上下文，复用领域 Service 的 RBAC；
3. 保持 SSE 字段 type/content 与事件类型不变；
4. 若为动作，写 Redis、TTL 10 分钟、保留 Jackson 类型信息，由领域服务执行；
5. 用模型桩测试并报告。
```

## 4. 数据库变更

```text
先读 docs/ai-development.md §5.4。
为 [变更描述] 增加数据库迁移：
1. 在 single 轨道新增 Flyway 版本，不改历史脚本；
2. 判断是否需要同步租户/平台轨道；
3. 同步实体、DTO、VO、Mapper 查询和回归数据；
4. 写迁移说明：向前兼容、回滚思路、影响范围；
5. 在干净开发库跑 verify。
```

## 5. 启动/编译排障

```text
后端启动/编译失败，请按 docs/ai-development.md 第 6 节和 references/troubleshooting.md 排查：
日志 → 端口 → 环境变量 → Lombok 注解处理 → 包名大小写，不要直接改数据库脚本。
最后报告根因、处理和验证结果。
```

## 6. 代码审查

```text
先读 docs/ai-development.md §2 硬规则与 references/backend-conventions.md。
审查 [文件/改动]：
1. 是否先搜了同构代码；
2. 权限注解是否在 Service 接口；
3. 跨表写是否原子；
4. 表变化是否新增 Flyway；
5. AI 工具是否注册并复用 RBAC；
6. 是否有测试与 OpenAPI 同步；
7. 输出问题清单，按严重程度排序。
```
