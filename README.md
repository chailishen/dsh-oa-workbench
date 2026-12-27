# OA 工作台（DSH 插件）

在 DeepSeek Harness 左侧栏增加 **「OA工作台」** 入口，点击后在主区域展示个人 OA 首页。

![OA 工作台图标](icon.svg)

## 首版内容

- **个性化问候**：按操作者本地时间显示问候，通过当前 OA MCP 获取操作者姓名和未筛选的待办总数；无待办时显示“目前没有待办”。
- **待办中心**：全部 / 今日新增 / 停留超24小时 / 停留超3天；支持标题搜索、流程类型筛选、分页、停留时长和 OA 原单入口。
- **我发起的**：全部 / 审批中 / 已完成 / 已退回；支持标题搜索、流程类型筛选、分页；点击后在右侧抽屉按需读取审批记录，不推断未返回的发起时间、当前审批人或后续节点。
- **智能发起**：最多 5 个可核验的推荐入口，优先按“我发起的”历史次数排序；历史不足时用配置的常用入口补位；按钮当前只显示“后续开放”提示，不发起写入。
- **状态反馈**：四块独立加载；失败显示原因和重试，保留上次成功内容并标明未刷新；分页未取齐时隐藏分类数量并提示。
- **类型筛选**：两个列表的流程类型下拉只包含当前搜索结果中实际出现的流程模板，按 `workflowId` 去重、按模板类型分组；选中某一类型后仍保留该搜索结果下的完整选项集合，不会缩成只剩当前一项。

首版只读，不包含同意、退回、提交、保存草稿等写操作。页面风格沿用提供的 HTML 原型，但使用 DSH 原生侧栏入口与 React 主面板渲染。

## 数据来源

Host 插件通过 **Streamable HTTP MCP** 调用当前 AgentOS MCP 网关中的 OA 工具：

- 测试环境工具前缀：`oa-`（默认；联调使用）
- 正式环境工具前缀：`product_oa-`
- 实际使用 `oa-oa_profile_show`、`oa-oa_workflow_todo_list`、`oa-oa_workflow_todo_count`、`oa-oa_workflow_my_list`、`oa-oa_workflow_my_count`、`oa-oa_workflow_templates`、`oa-oa_workflow_logs` 等当前 MCP 工具（正式环境对应 `product_oa-` 前缀）。旧版 `huaqing_oa_*` 文档不是本插件的接口来源。
- 不调用本地 `huaqing` CLI；不把模拟数据当作 OA 数据。

凭据使用 DSH 凭据引用（默认 `MCP_AGENTOS_TOKEN`），由 Host 侧读取；客户端浏览器代码只访问同源的 `/api/oa-workbench`，不接触令牌。

## 配置

当前通过 `cordis.patch.yml` 的插件 config 配置（由 DSH profile 管理）：

| 字段 | 默认值 | 说明 |
|---|---|---|
| `environment` | `test` | `test` 使用 `oa-`；`production` 使用 `product_oa-` |
| `gatewayUrl` | `http://192.168.2.11/api/ai-gateway/api/v1/mcp/` | AgentOS MCP 网关地址 |
| `oaWebOrigin` | 空 | OA 网页站点地址（协议 + 主机，例如 `https://oa.example.com`）。当前 MCP 返回的 `pcUrl`/`formUrl` 是 `/sp/workflow/flowpage/view/...` 相对路径；配置此项后会拼成可点击的 OA 原单链接，留空时不显示链接，避免跳到 DSH 自身路径 |
| `credentialRef` | `MCP_AGENTOS_TOKEN` | 保存 AgentOS 令牌的 DSH 凭据引用；令牌不写入 bundle |
| `presetWorkflows` | 出差申请-产研院、科研项目差旅费报销、请假流程、合同用印、业务接待报销 | 历史不足时的常用入口；可以填模板 ID 或唯一的模板名称 |
| `timeoutMs` | `30000` | 单次 MCP 请求超时（1s–120s） |
| `maxPages` | `50` | 单次列表分页上限（每页 100 条） |
| `templateCacheTtlMs` | `300000` | 流程模板目录缓存时长 |

## 当前联调状态

- 已用有数据的 testOA 账号验证：操作者辛公舜，当前待办 46 条、我发起的 3 条、可发起模板 153 个。
- 真实待办列表的当前环节来自 `status` 字段，列表没有 `currentNodeNames`；已按真实字段兼容。审批日志返回 `logs[]` / `nodeName` / `logType` / `operateDatetime` / `userName` / `remark`，已映射并清理富文本标签。
- 真实 `flowStatus` 样本已确认 `1=审批中`、`6=待提交`、`0=草稿`；`2=已退回`、`3=正常归档` 取自当前 MCP 工具 schema，测试账号目前没有对应申请，首次出现时应再核对。
- 实际 `workflow_logs` 工具没有页码参数，单次最多返回 100 条。页面会明确显示“单次最多 100 条”，达到 100 条时提示可能未显示全部。需求中的完整分页能力需要该 MCP 工具补充分页参数后才能实现。
- 当前接口不提供 `person_resolve` 一类姓名解析工具；日志直接使用接口返回的 `userName`，缺失时显示用户 ID。
- 当前 MCP 返回的 `pcUrl` / `formUrl` 是相对路径。`oaWebOrigin` 需要配置为测试 OA 的网页地址后，原单链接才会显示并可打开。

## 开发与验证

```bash
cd /path/to/dsh-oa-workbench
TZ=Asia/Shanghai node --test tests/*.test.mjs
node --check client.js
```

安装：在 DSH 的 **插件 → 添加插件** 选择本目录，或用 `plugin_manager` 的 `install_bundle` 安装后启用。修改插件文件后，在 DSH 重新激活该插件行，并刷新页面查看 client 更新。
