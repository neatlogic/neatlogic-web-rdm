# 研发管理模块（社区版）

社区版研发管理（RDM）以项目为单位组织需求、任务、缺陷、迭代和测试。团队可以用项目模板统一应用配置，在工作台跟进个人工作，再通过甘特图和仪表板查看项目进展。

商业版复用社区版的项目和工作项页面，增加应用事件、事件执行记录和研发价值流。下表按前端路由和组件注册情况整理。项目中实际可见的应用取决于项目配置、用户权限和后端提供的能力。

## 社区版支持的组件与功能

页面入口见 [rdm.js](./rdm.js)，路由见 [router.js](./router.js)。表中的路径位于 `rdm.html#` 之后，项目应用使用 `/<应用标识>/:projectId/:appId` 形式的路径。

| 组件或功能 | 路由或应用标识 | 支持范围 |
| --- | --- | --- |
| [工作台](./pages/workbench/task-list.vue) | `/task-list/doing`、`/task-list/done`、`/task-list/mycreated`、`/task-list/favorite` | 分别查看我的待办、我的已办、我上报的和我的关注，按项目查看工作项。 |
| [项目管理](./pages/project/project-manage.vue) | `/project-manage`、`/project-edit/:projectId?` | 新建项目，维护项目信息、成员、通知策略和启用的应用。 |
| [项目模板](./pages/template/) | `/template-manage`、`/template-edit/:templateId?` | 配置应用、属性、状态、流转关系、关联策略和通知，供项目复用。 |
| [模板同步](./pages/template/sync/) | 模板编辑页的同步项目、同步记录 | 选择目标项目、预览差异、确认同步范围，查看任务结果并重试失败项目。 |
| [优先级管理](./pages/priority/) | `/priority-manage` | 维护工作项优先级的名称、颜色和顺序。 |
| [项目概览](./pages/project/viewtab/project/) | `/project/:projectId?` | 查看项目信息、成员、活动和已启用的应用。 |
| [需求](./pages/project/viewtab/story/)、[任务](./pages/project/viewtab/task/)、[缺陷](./pages/project/viewtab/bug/) | `story`、`task`、`bug` | 查询工作项，查看详情、处理人、关联项和变更历史，按应用配置进行状态流转。 |
| [迭代](./pages/project/viewtab/iteration/) | `iteration` | 查看进行中和已关闭的迭代，跟踪迭代内的工作项。 |
| [测试用例](./pages/project/viewtab/testcase/)与[测试计划](./pages/project/viewtab/testplan/) | `testcase`、`testplan` | 按目录管理测试用例，在测试计划中组织用例，维护与需求的关联。 |
| [甘特图](./pages/project/viewtab/gantt/)与[仪表板](./pages/project/viewtab/dashboard/) | `gantt`、`dashboard` | 用时间轴查看工作项排期，创建和查看项目仪表板。 |
| [GitLab 提交](./pages/project/viewtab/gitlab/) | `gitlab` | 配置 Webhook，查询项目应用收到的 GitLab 提交记录。 |

需求和缺陷页面可以在列表、故事墙和甘特图之间切换。列表适合筛选工作项，故事墙便于按状态跟进进度，甘特图用于查看排期。

需求列表地址为 `rdm.html#/story/:projectId/:appId`，需求详情地址为 `rdm.html#/story-detail/:projectId/:appId/:id`。从 CodeHub 等模块打开已有详情链接时，仍使用这些地址。

## 商业版新增的组件与功能

商业扩展由 `src/commercial-module/rdm/import.js` 注册。事件设置需要商业组件已注册、租户具有相应授权，并且后端事件能力检查通过。具体事件和可选插件由后端按应用提供。

| 组件或功能 | 扩展标识 | 支持范围 |
| --- | --- | --- |
| 应用事件设置 | `rdmEventSetting` | 在项目或模板的应用设置中选择事件并配置处理插件，模板同步时可绑定已有事件配置。 |
| 条件判断 | `ISSUE_CONDITION` | 按工作项条件决定是否执行子插件。 |
| 邮件通知 | `ISSUE_EMAIL`、`GITLAB_EMAIL` | 在工作项或 GitLab 事件中配置邮件发送。 |
| 调用集成 | `ISSUE_INTEGRATION`、`GITLAB_INTEGRATION` | 选择集成并配置调用参数，支持嵌套子插件。 |
| 更新状态 | `ISSUE_UPDATESTATUS` | 在工作项事件中配置目标状态。 |
| 事件记录 | `rdmEventAudit` | 在详情页查看事件及其插件的执行结果、耗时和跳过情况。 |
| 研发价值流 | `vsm` | 展示交付时长、交付数量、工作项分布和人员投入趋势，分析状态停留时长和积压情况。 |
| 价值流状态映射 | `rdmAppEditor` 下的 `vsm` | 在项目应用设置中查看默认分类，按需覆写研发计时和交付统计使用的状态分类。 |

**通知与事件的区别**  社区版可以维护项目和应用的通知策略。配置“需求创建后先判断条件，再调用集成”这类处理逻辑，则需要商业版的事件设置。社区版的 [事件能力查询](./api/event/event.js) 只负责判断入口是否可用。

## 安装与升级

本仓库由 `neatlogic-web` 统一构建。主仓库忽略 `src/community-module/*`，从内置 RDM 的旧版本升级时，需要在构建前单独准备社区版源码。目录名保持为 `rdm`。

首次安装时，在 `neatlogic-web` 根目录执行以下命令。示例使用 `develop4.0.0` 分支，其他版本应选择与主仓库匹配的分支。

```sh
git clone -b develop4.0.0 git@gitee.com:neat-logic/neatlogic-web-rdm.git src/community-module/rdm
```

| 使用场景 | 构建前应准备的目录 |
| --- | --- |
| 仅社区版 | `src/community-module/rdm` |
| 启用商业扩展 | 同时准备 `src/community-module/rdm` 和 `src/commercial-module/rdm` |
| 无研发管理 | 两个 RDM 目录均不放入构建源码，指定页面列表也应移除 `rdm`。CodeHub 版本详情保留已有的关联项，按纯文本展示。 |

## 验证

添加、移除或移动模块后，重新启动开发服务或重新构建并部署前端。在已安装依赖的 `neatlogic-web` 根目录运行以下命令。

```sh
node src/community-module/rdm/scripts/check-rdm-template-status.cjs
npm run rs-build
```

第一条命令离线检查模板和项目设置。第二条命令构建前端，使用 Vue CLI 的环境可运行 `npm run build`。登录后打开 `rdm.html#/project-manage`，进入已启用需求的项目，检查需求列表和详情。启用商业扩展后，可在对应项目中继续检查事件设置和研发价值流。
