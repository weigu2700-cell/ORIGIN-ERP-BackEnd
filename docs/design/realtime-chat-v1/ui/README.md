# 员工实时聊天 V1 · Web 与移动端页面设计

日期：2026-11-03。状态：**设计评审稿**（后端接口尚未实现，原型使用模拟数据，不连接任何服务）。

- [页面设计说明](design-spec.md)：信息架构、页面清单与接口映射、各页面规范、状态与异常、视觉组件、待评审事项。
- [原型入口](prototype/index.html)：用浏览器直接打开。
  - [Web 端](prototype/web.html)：三栏聊天工作区，含建群、成员管理、文件上传状态、断网等交互。
  - [移动端（可点击）](prototype/mobile.html) 与 [状态看板](prototype/mobile.html#board)：iPhone 画幅。
- [exports/](exports/)：关键状态导出图。

## 导出图

| 文件 | 内容 |
| --- | --- |
| `web-01-group-chat.png` | 群聊 + 右侧群信息（成员视角），含文件/图片/未读分割线 |
| `web-02-create-group.png` | 建群对话框：选人、群名称、已选条 |
| `web-03-upload-states.png` | 上传中 / 安全检查 / 被拦截 / 发送失败 |
| `web-04-owner-manage.png` | 群主视角的成员与群管理 |
| `web-05-offline.png` | 断网状态条 |
| `web-06-dissolved.png` | 已解散的群（只读） |
| `web-07-confirm-dissolve.png` | 解散群聊二次确认 |
| `web-08-system-notice.png` | 系统通知会话 |
| `mobile-board.png` | 移动端 14 个关键状态 |

## 说明

- 原型字段命名与 [API 文档](../api.md) 对齐，数据均为虚构示例。
- 原型只表达布局、状态与交互，不代表接口已可调用，也不是最终视觉验收。
- 实现阶段：Web 端（Vue）与移动端（Flutter）按本说明分别落地，联调顺序见 API 文档第 9 节。
