# 排障表

按“症状 → 先检查 → 处理”顺序执行，不要跳步改数据库脚本或业务逻辑。

| 症状 | 先检查 | 处理 |
| --- | --- | --- |
| 启动失败：`Could not resolve placeholder 'AI_API_KEY'` | 环境变量是否设置 | 本地设 `AI_API_KEY=placeholder` 可启动；助手联调必须换真实凭据 |
| 8080 端口被占用 | `lsof -nP -iTCP:8080 -sTCP:LISTEN` | 结束旧 Java 进程或改端口；确认 Maven Wrapper 与 Java 子进程都退出 |
| 数据库连接失败 | 3306 端口、账号密码、`SPRING_DATASOURCE_*` | 启动 MySQL；修正环境变量；确认库 `smart-erp` 存在 |
| Redis 连接失败 / Redisson 超时 | 6379 端口、Docker 容器状态 | 启动 Redis 容器或修正 `SPRING_DATA_REDIS_*` |
| 编译报 getter/setter 不存在 | IDE 注解处理、`pom.xml` lombok 处理器配置 | 开启注解处理；不要手写 Lombok 已能生成的方法 |
| 编译报类重复 / 找不到符号 | `FactoryDto` vs `FactoryDTO` import | 统一为 `org.smart.erp.master.dto.FactoryDTO.*` |
| macOS 本地通过、Linux/CI 失败 | 包名大小写 | 保持 `master/dto/FactoryDTO`、`system/Enum` 原样，不用大小写不一致路径覆盖 |
| Flyway 版本警告 | MySQL 是否高于已验证版本 | 警告通常不阻断；迁移失败单独处理 |
| Flyway 校验失败 | 是否改了已执行脚本 | 恢复历史脚本，改为新增版本 |
| 集成测试未运行 | Docker 是否可用、测试注解 | 不要把跳过视为通过；CI 应提供 Docker |
| 助手调用报错 | 是否使用 `placeholder` | 换真实 API Key；模型地址/模型名按实际服务配置 |
| 流式助手事件异常 | SSE 字段与事件类型 | 保持 `type`、`content` 与 `CONTENT/TITLE/ACTION/ERROR` |
| 动作确认失败 | Redis 序列化、TTL、用户/版本校验 | `AiPendingAction` 保留 Jackson 类型信息；TTL 10 分钟；由领域服务执行 |
| multi 业务返回 503 | `tenancy.mode` | 当前边界，不是 bug |
| IM 启用后前端跨域失败 | `IM_WEB_ORIGIN`、配置文件硬编码地址 | 替换 `application-im.yaml` 中的 `http://10.176.245.36:5173` |
| 报“找不到顶层实体包” | `type-aliases-package=org.smart.erp.entity` | 源码按模块分包，不要新增顶层 `org.smart.erp.entity` 包 |

## 推荐排查命令

```bash
lsof -nP -iTCP:8080 -sTCP:LISTEN
lsof -nP -iTCP:3306 -sTCP:LISTEN
lsof -nP -iTCP:6379 -sTCP:LISTEN
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
tail -100 /tmp/origin-erp-service.log
./mvnw clean compile
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/v3/api-docs
```
