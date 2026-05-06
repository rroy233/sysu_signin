<p align="center">
  <img src="src\assets\icon_sysu_sign_helper.png" width="80" alt="鸭大报到" />
</p>

<h1 align="center">🦆 鸭大报到</h1>
<p align="center">一个纯前端的「学生报到」签到助手</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-005f33?logo=vuedotjs" alt="Vue" />
  <img src="https://img.shields.io/badge/Vite-7.3-646cff?logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Naive%20UI-2.43-18a058?logo=naiveui" alt="Naive UI" />
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License" />
  <img src="https://img.shields.io/github/actions/workflow/status/rroy233/sysu_signin/ci.yml?label=CI" alt="CI status" />
  <img src="https://img.shields.io/badge/package-bun-14151a?logo=bun" alt="Bun" />
</p>

<p align="center">
  <a href="https://vercel.com/new/clone?repository-url=https://github.com/rroy233/sysu_signin">
    <img src="https://vercel.com/button" alt="Deploy with Vercel" />
  </a>
</p>

<p align="center">
  <a href="README_EN.md">English</a>
</p>

## 简介

**鸭大报到** 复刻了企业微信「学生报到」小程序的完整签到流程。

## 功能

- **活动查询** — 输入学号即可获取待签到活动列表
- **GPS 签到** — 地图选点 + 校区快捷定位。
- **WiFi 校验** — 支持填写 WiFi 名称。
- **人脸认证** — 可选上传人脸照片，应对需要人脸识别的活动。

## 本地开发

```bash
# 安装依赖
bun install

# 启动开发服务器
bun run dev

# 语法检查
bun run lint

# 生产构建
bun run build
```

开发模式下，`/sign/*` 请求通过 Vite proxy 转发至 `facerecog.sysu.edu.cn`。

## 一键部署

点击上方 Deploy 按钮，或手动操作：

1. Fork 本仓库
2. 在 [Vercel](https://vercel.com) 中导入仓库
3. 无需配置环境变量，直接部署

生产环境通过 `api/proxy.js`（Vercel Serverless Function）代理 API 请求，并自动模拟微信环境 UA 与 Referer。

## 参与贡献

### 提交 Issue

[创建 Issue](https://github.com/rroy233/sysu_signin/issues/new/choose) 时，选择对应的模板并填写必填信息：

| 模板 | 用途 |
|------|------|
| 🐛 [Bug 报告](https://github.com/rroy233/sysu_signin/issues/new?template=bug_report.yml) | 报告错误或异常行为 |
| ✨ [功能请求](https://github.com/rroy233/sysu_signin/issues/new?template=feature_request.yml) | 提出新功能或改进建议 |
| ❓ [提问](https://github.com/rroy233/sysu_signin/issues/new?template=question.yml) | 询问使用或配置相关的问题 |
| 📖 [文档问题](https://github.com/rroy233/sysu_signin/issues/new?template=doc_issue.yml) | 报告文档错误、过时内容或缺失信息 |

### 提交 Pull Request

1. Fork 仓库并创建新分支
2. 完成修改，确保 `bun run lint` 和 `bun run build` 通过
3. [创建 PR](https://github.com/rroy233/sysu_signin/compare) 并填写模板：描述改动内容、关联 Issue、效果截图
4. 勾选 Checklist 后提交

## 免责声明

> ⚠️ **重要提示**

- **非官方项目** — 本工具与SYSU及企业微信无关，纯属个人技术项目。
- **纯前端运行** — 所有逻辑在浏览器中执行，不收集、不上传用户数据至第三方服务器。
- **仅供学习** — 本工具仅供技术研究与交流，请勿用于违反校规或法律的行为。
- **自行担责** — 使用本工具产生的任何后果由用户自行承担。

## License

MIT
