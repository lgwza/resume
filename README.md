# 个人简历模板

极简风格的个人学术简历网页模板，提供中文、英文两个版本。页面只负责渲染，所有简历内容都存放在独立的 JSON 数据文件中，便于替换为后端接口，实现前后端解耦。

## 特性

- 极简排版，适配桌面与移动端，打印时自动切换为 A4 版式
- 中文 / 英文两个版本，通过 `?lang=zh`、`?lang=en` 切换
- 包含基本信息、照片、教育背景、研究方向、科研成果、科研项目、获奖荣誉、技能
- 栏目名称、按钮、页脚等界面文案也全部来自数据文件，HTML 中没有写死的内容
- 无框架、无构建步骤，纯 HTML / CSS / JavaScript

## 目录结构

```
.
├── index.html          # 页面骨架，只包含挂载点
├── css/style.css       # 极简样式与打印样式
├── js/app.js           # 读取 JSON 并渲染页面
├── data/zh.json        # 中文版内容
├── data/en.json        # 英文版内容
└── assets/myself.jpg   # 照片占位图（请替换为本人照片）
```

## 本地预览

页面通过 `fetch` 读取 JSON，直接双击 `index.html` 会被浏览器安全策略拦截，需要启动静态服务器：

```powershell
python -m http.server 8000
# 或 npx serve .
```

然后访问 `http://localhost:8000`。英文版为 `http://localhost:8000/?lang=en`。

## 替换内容

1. 编辑 `data/zh.json` 与 `data/en.json`，示例内容均为虚构，请替换为真实信息。
2. 将照片放入 `assets/`，并修改 JSON 中的 `basics.photo` 路径（支持 jpg、png、svg）。
3. 界面文案位于 `ui` 字段，可一并修改；某个栏目不需要时，把对应数组留空（`[]`）即可自动隐藏。
4. 配色与字体可在 `css/style.css` 顶部的 CSS 变量中调整。

## 数据结构

| 字段 | 说明 |
| --- | --- |
| `ui` | 界面文案：语言、栏目名、按钮、页脚 |
| `basics` | 姓名、论文署名（`authorNames`，用于加粗）、照片、简介、联系方式 |
| `education` | 教育经历：`period`、`degree`、`school`、`detail` |
| `interests` | 研究方向标签数组 |
| `publications` | 论文：`year`、`title`、`authors`、`venue`、`note`、`tags`、`links` |
| `projects` | 项目：`period`、`name`、`role`、`description` |
| `awards` | 获奖：`year`、`title`、`issuer` |
| `skills` | 技能：`label`、`items` |

## 接入后端

`js/app.js` 顶部的 `DATA_FILES` 决定数据来源：

```js
const DATA_FILES = {
  zh: 'data/zh.json',
  en: 'data/en.json',
};
```

把值改成后端接口地址（如 `/api/resume?lang=zh`）即可。只要接口返回相同结构的 JSON，前端模板无需任何改动。

## 部署

可部署到任意静态托管（GitHub Pages、Vercel、Netlify 等）。部署后 JSON 可正常访问，无需额外配置。
