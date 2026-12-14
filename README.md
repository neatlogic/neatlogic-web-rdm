# 研发管理（社区版）

本仓库提供 NeatLogic 研发管理的前端入口、项目和工作项页面、接口封装及中英文资源。模块由 `neatlogic-web` 统一构建，沿用 `rdm.html` 和原有路由。

## 安装与升级

升级到拆分后的主仓库时，需要研发管理的环境应在构建前单独准备本仓库。主仓库忽略 `src/community-module/*`，只拉取主仓库不会获得社区版源码。

| 使用场景 | 构建前应准备的目录 |
| --- | --- |
| 仅社区版 | `src/community-module/rdm` |
| 启用商业扩展 | 同时准备 `src/community-module/rdm` 和 `src/commercial-module/rdm` |
| 无研发管理 | 两个 RDM 目录均不放入构建源码，指定页面列表也应移除 `rdm` |

商业版的事件配置和价值流依赖社区版提供的组件和接口。目录名应保持为 `rdm`。添加、移除或移动模块后，重新启动开发服务或重新构建并部署前端，确保构建工具重新发现入口。

## 验证

在已安装依赖的 `neatlogic-web` 根目录运行以下命令。

```sh
node src/community-module/rdm/scripts/check-rdm-template-status.cjs
npm run rs-build
```

第一条命令离线检查模板和项目设置。第二条命令构建前端。使用 Vue CLI 的环境可运行 `npm run build`。安装社区版后，检查项目管理、需求和缺陷详情能否打开。无研发管理时，CodeHub 版本详情保留接口返回的关联项，以纯文本展示。
