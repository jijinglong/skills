---
name: configure-project-icons
description: 将指定 Google Play 应用的官方图标发布到阿里云 OSS，并在项目管理后台配置、回读和验证。适用于单个项目或一批「项目代码 + 商店链接」，包括更新已有图标。
---

# 配置项目图标

使用用户给出的项目代码和 Google Play 链接。项目代码、包名和商店展示名分别记录，例如内部项目代码与商店名不同，仍按用户指定的对应关系操作。

## 确定项目和环境

从当前请求或同一任务已确认的上下文取得目标环境；有多个可能环境且无法判断时再询问。使用该环境的项目管理页，按代码或 ID 精确定位记录，记录项目 ID、名称和当前图标地址。项目不存在或搜索有重名时，先澄清对应关系。

读取用户为该环境指定的本机配置。约定位置为 `~/.config/configure-project-icons/<系统名>-<环境>.json`，也可直接指定路径。选择与当前系统及目标环境对应的配置。配置保存 OSS 区域、桶、对象前缀、已安装 `ali-oss` 的 Node 项目目录、可选的凭证文件路径，以及可选的 `adminUrl`。凭证来自已指定的文件或运行时环境，只用于当前目标。生产变更以当前用户请求的项目和环境为范围。

## 准备与上传

在技能目录运行以下命令。每个项目使用单独的输出文件和对象名。对象名通常是项目代码的小写形式；已有不同命名约定时沿用该项目的约定。

```sh
python3 scripts/prepare.py 'https://play.google.com/store/apps/details?id=com.example.game' /tmp/project-icons/example.webp
node scripts/publish.cjs ~/.config/configure-project-icons/example.json example /tmp/project-icons/example.webp
```

1. `prepare.py` 重新读取指定包名的官方商店页，核对页面包名及实际标为应用图标的图片，生成单帧 512 × 512 无损 WebP，保留透明度。输出包含包名、商店名及本地文件位置。图标字段不一致或商店页不可用时，查看对应地区的商店页，核对后再继续。同名应用、推荐卡片、截图和特色图不能用于替代。
2. `publish.cjs` 使用 Node.js 22+、`ali-oss` 和本机配置，创建 `<prefix>/<slug>.webp`，并以匿名 HTTPS GET 逐字节核对。目标已有相同图片时复用；同名对象内容不同时使用带内容摘要的新地址，原地址仍可用于回退。上传或回读失败时，保留该项目当前配置。只把脚本校验成功后输出的 `url` 写入后台。准备图片和发布都用到 WebP 工具；准备步骤还需要 Python 3 和 curl。

本机配置示例（将占位值替换为已授权的环境配置）：

```json
{
  "region": "oss-cn-beijing",
  "bucket": "your-public-assets",
  "prefix": "app-icons",
  "sdkRoot": "/absolute/path/to/node-project",
  "credentialEnvFile": "/absolute/path/to/authorized-oss.env",
  "adminUrl": "https://admin.example.com/projects"
}
```

使用运行时注入凭证时省略 `credentialEnvFile`。支持 `OSS_ACCESS_KEY_ID`、`OSS_ACCESS_KEY_SECRET` 和临时凭证配套的 `OSS_SECURITY_TOKEN` 或 `OSS_STS_TOKEN`。本机配置及其引用的凭证文件留在运行环境中。

## 写入并回读

在已登录的项目管理页筛到目标记录并打开「编辑」，再次核对 ID 和代码，只填写「项目图标」后保存。已有受支持的管理 API 时也可使用；若接口要求完整记录，先读当前值，保留名称、代码和启用状态。保存前发现图标被其他人更改时重新核对该条记录。

重新查询每个项目，确认已持久化的图标地址与脚本输出一致。在渲染该项目的行内检查图片已加载、实际来源是该 OSS 地址、原始宽高都是 512。批量任务逐项记录结果；保存结果不确定时先回读再决定是否重试。交付项目代码、ID、可打开的图标链接及未完成项。
