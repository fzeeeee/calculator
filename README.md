# 热量缺口计算器

一个托管在 Cloudflare Pages 的静态应用，用于计算每日热量缺口。

## 功能特性

- 🔢 使用 Mifflin-St Jeor 公式计算基础代谢率 (BMR)
- 🍎 食物搜索与添加（内置 250+ 种常见食物）
- 🏃 运动记录 - 支持手动输入或 METs 自动计算
- 📊 实时热量缺口计算
- 💾 本地数据存储（localStorage）
- 🌙 自动支持深色模式
- 📱 完全响应式设计
- 🔄 每日早上 6 点自动重置记录

## 技术栈

- 纯静态 HTML + JavaScript（零构建步骤）
- 无后端服务器，所有逻辑在浏览器中运行

## 本地开发

直接在浏览器中打开 `index.html` 即可使用。

```bash
# 使用本地服务器（推荐）
python -m http.server 8000
# 或
npx serve
```

## 部署到 Cloudflare Pages

### 方法一：通过 Git 仓库部署

1. 将项目推送到 GitHub / GitLab 仓库
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
3. 进入 **Workers & Pages** → **Create application** → **Pages**
4. 选择 **Connect to Git**
5. 授权并选择你的仓库
6. 配置构建设置：
   - **构建命令**: 留空（无构建步骤）
   - **构建输出目录**: `.` (根目录)
   - **Node.js 版本**: 任意（不使用）
7. 点击 **Save and Deploy**

### 方法二：直接上传部署

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. 进入 **Workers & Pages** → **Create application** → **Pages**
3. 选择 **Upload assets**
4. 将整个项目文件夹拖入上传区域
5. 点击 **Deploy site**

## 项目结构

```
/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── app.js          # 核心逻辑
│   └── food-data.js    # 食物数据库
└── README.md           # 本文件
```

## 数据来源

- **食物营养数据**: 美国农业部食品数据中心 (USDA FoodData Central)
- **METs 数据**: The Compendium of Physical Activities

## 隐私说明

所有用户数据仅存储在浏览器的 `localStorage` 中，不会上传到任何服务器。清除浏览器数据可完全删除所有记录。

## License

MIT
