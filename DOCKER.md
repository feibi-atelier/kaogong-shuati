# Docker 部署（fork 新增）

本仓库 fork 自 [ERRRC/kaogong-shuati](https://github.com/ERRRC/kaogong-shuati)，
项目与题库归原作者所有，本 fork 只新增 Docker 部署文件与镜像构建工作流。

镜像：`ghcr.io/feibi-atelier/kaogong-shuati:latest`（amd64 / arm64 多架构，题库已打进镜像；public/tarzan-img 的 377MB 本地图片副本在 Web 模式下无人引用（题目图片走粉笔 CDN 加载），已通过 .dockerignore 排除以减小镜像）

用法见仓库根目录 `docker-compose.yml`：建好 `data/` 目录后 `docker compose up -d`，
浏览器打开 compose 里绑定的局域网地址即可。做题记录与 AI 配置（含 Key）保存在 `data/`。

内置技能：默认 AI 角色引用的 gongkao-huasheng13 / shenlun-master 两个技能
（上游 ref-skills/ 副本，MIT，版权归原作者）已在构建时打包，容器启动时
自动注入技能库（仅缺失时写入，不覆盖用户版本），无需手动导入。

安全审查结论（2026-12-28，基于上游 12cf8e7）：
运行时零 npm 依赖、仅 Node 内置模块；无 eval、无硬编码 Key、默认 AI 未启用；
唯一子进程是 PDF 材料提取里写死的 Windows Chrome 路径，Linux 容器内不会触发。
主要风险是无登录系统：能打开页面的人可改 AI 配置、删记录，并可借
models-proxy / skills/fetch 接口让服务器请求内网地址。因此只绑局域网地址，
不要暴露到公网或公网 IPv6；在外使用走 Tailscale 等 VPN。
