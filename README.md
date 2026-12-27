# YouTube Premium 订阅各地区定价

参照 `gptpricing.wztxy.site` 风格打造的深海夜蓝毛玻璃静态网页，打开即自动动态拉取最新各国价格（`prices.json`）与实时汇率（`open.er-api.com`）。

## 目录结构

- `index.html` / `styles.css` / `app.js`：前端页面与交互逻辑（零依赖纯原生 ES Module）
- `prices.json`：前端动态读取的各国最新价格数据文件
- `data.js`：币种元数据、套餐定义及离线兜底数据
- `scripts/fetch_prices.py`：零依赖 Python 自动抓取脚本（支持按国家代理直抓 YouTube 官网）
- `.github/workflows/update-prices.yml`：GitHub Actions 每日定时自动更新工作流

## 全自动更新部署指南（推荐 GitHub Pages / Cloudflare Pages）

1. 将本目录推送到你的 GitHub 仓库，并在仓库 `Settings -> Pages` 中选择从 `main` 分支根目录部署（或绑定到 Cloudflare Pages / Vercel）。
2. （可选，开启各国官网实时直抓）在仓库 `Settings -> Secrets and variables -> Actions` 中新增 Secret：
   - Name: `PROXY_URL_TEMPLATE`
   - Value: 支持按国家路由的住宅代理地址模板，例如：
     `http://your_user-{COUNTRY}:your_pass@p.webshare.io:80`
3. GitHub Actions 将在每天北京时间 `08:00` 自动运行 `scripts/fetch_prices.py` 更新 `prices.json` 并推送，网页端每次打开都会自动拉取最新价格与最新汇率。你也可以在仓库 `Actions` 页面随时点击 **Run workflow** 立即更新。

## 本地运行与手动更新

```bash
# 1. 启动本地预览
python -m http.server 8765

# 2. 手动运行抓取脚本（可选配置代理环境变量）
# PowerShell:
$env:PROXY_URL_TEMPLATE="http://user-{COUNTRY}:pass@p.webshare.io:80"
python scripts/fetch_prices.py
```
