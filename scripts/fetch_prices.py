#!/usr/bin/env python3
"""
YouTube Premium 全球各地区定价自动抓取与同步脚本（零第三方依赖，仅使用 Python 标准库）

运行模式：
1. 代理直抓模式（推荐，最精准）：
   设置环境变量 PROXY_URL_TEMPLATE，使用 {country} 或 {COUNTRY} 占位符，例如：
   - Webshare 动态住宅：http://username-{COUNTRY}:password@p.webshare.io:80
   - 通用住宅代理：     http://user-country-{country}:pass@gate.provider.com:7000
   脚本会并发使用各国出口 IP 请求 https://www.youtube.com/premium?gl={COUNTRY}&hl=en，
   直接解析页面 ytInitialData 中的最新月付/年付/家庭/学生价格。

2. 无代理直连模式（开箱即用）：
   当未设置 PROXY_URL_TEMPLATE 时，脚本会：
   - 尝试通过 YouTube ?gl={COUNTRY} 及公开社区定价源拉取最新变动；
   - 将抓取到的新价格安全合并到 prices.json，未抓到的地区自动保留现有有效基准价，
     确保 prices.json 始终完整不缺行。
"""

from __future__ import annotations

import concurrent.futures
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
PRICES_JSON_PATH = ROOT_DIR / "prices.json"
DATA_JS_PATH = ROOT_DIR / "data.js"

PROXY_URL_TEMPLATE = os.environ.get("PROXY_URL_TEMPLATE", "").strip()
MAX_WORKERS = int(os.environ.get("FETCH_WORKERS", "8"))
REQUEST_TIMEOUT = int(os.environ.get("FETCH_TIMEOUT", "15"))

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)

# 公开社区维护的 YouTube Premium 价格数据源（可选自动补充）
COMMUNITY_SOURCES = [
    "https://raw.githubusercontent.com/nice-pricing/youtube-premium-prices/main/prices.json",
]

# 常见货币符号与数字提取正则
PRICE_NUMBER_RE = re.compile(
    r"(?:US\$|CA\$|A\$|NZ\$|HK\$|NT\$|S\$|MX\$|R\$|E£|GH₵|KSh|RM|Rp|PLN|RON|CHF|ARS|COP|CLP|AED|SAR|[$€£¥₹₺₦₨₴₱₫฿₩₪₸৳₽])\s*([0-9][0-9,\.\s]*)"
    r"|([0-9][0-9,\.\s]*)\s*(?:kr|zł|Ft|Kč|RON|PLN|CHF|EUR|USD|TRY|MXN|BRL|INR|JPY|KRW|THB|VND|IDR|PHP|MYR|AED|SAR)",
    re.IGNORECASE,
)


def parse_number(raw: str) -> float | None:
    """将各种地区格式的数字字符串（如 1,280 / 15,99 / 79.000）安全转换为 float。"""
    s = raw.strip().replace("\u00a0", "").replace(" ", "")
    if not s:
        return None
    # 同时存在逗号和点号：判断谁是小数点
    if "," in s and "." in s:
        if s.rfind(",") > s.rfind("."):
            s = s.replace(".", "").replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "," in s:
        parts = s.split(",")
        # 类似 15,99 -> 小数点；类似 1,280 -> 千分位
        if len(parts[-1]) == 2:
            s = s.replace(",", ".")
        else:
            s = s.replace(",", "")
    elif "." in s:
        parts = s.split(".")
        # 类似 79.000 -> 千分位（如印尼盾、越南盾、智利比索）
        if len(parts[-1]) == 3 and len(parts) >= 2:
            s = s.replace(".", "")
    try:
        val = float(s)
        return val if val > 0 else None
    except ValueError:
        return None


def extract_first_price(text: str) -> float | None:
    m = PRICE_NUMBER_RE.search(text)
    if not m:
        return None
    num_str = m.group(1) or m.group(2)
    return parse_number(num_str) if num_str else None


def build_opener(country_code: str) -> urllib.request.OpenerDirector:
    handlers: list[Any] = []
    if PROXY_URL_TEMPLATE:
        proxy_url = (
            PROXY_URL_TEMPLATE
            .replace("{COUNTRY}", country_code.upper())
            .replace("{country}", country_code.lower())
        )
        handlers.append(urllib.request.ProxyHandler({"http": proxy_url, "https": proxy_url}))
    return urllib.request.build_opener(*handlers)


def fetch_youtube_premium_html(country_code: str) -> str | None:
    url = f"https://www.youtube.com/premium?gl={country_code.upper()}&hl=en"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept-Language": "en-US,en;q=0.9",
            "Cookie": "CONSENT=YES+cb.20240101-01-p0.en+FX+999; PREF=hl=en",
        },
    )
    opener = build_opener(country_code)
    try:
        with opener.open(req, timeout=REQUEST_TIMEOUT) as resp:
            if resp.status != 200:
                return None
            return resp.read().decode("utf-8", errors="ignore")
    except Exception:
        return None


def parse_youtube_plans_from_html(html: str) -> dict[str, Any]:
    """从 YouTube Premium 页面 HTML 的 ytInitialData 中提取各套餐价格。"""
    match = re.search(r"var\s+ytInitialData\s*=\s*(\{.*?\});\s*</script>", html, re.DOTALL)
    if not match:
        match = re.search(r"ytInitialData\"\s*:\s*(\{.*?\})\s*,\s*\"", html, re.DOTALL)
    if not match:
        return {}

    try:
        data = json.loads(match.group(1))
    except json.JSONDecodeError:
        return {}

    # 递归收集所有可读文本片段，定位套餐标题与相邻价格
    texts: list[str] = []

    def walk(node: Any) -> None:
        if isinstance(node, dict):
            if "simpleText" in node and isinstance(node["simpleText"], str):
                texts.append(node["simpleText"])
            if "runs" in node and isinstance(node["runs"], list):
                joined = "".join(
                    r.get("text", "") for r in node["runs"] if isinstance(r, dict)
                ).strip()
                if joined:
                    texts.append(joined)
            for v in node.values():
                walk(v)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(data)
    parsed: dict[str, Any] = {}

    for i, t in enumerate(texts):
        low = t.lower().strip()
        window = " | ".join(texts[i : i + 6])

        if low in ("individual", "individual plan") and "individual" not in parsed:
            p = extract_first_price(window)
            if p:
                parsed["individual"] = {"monthly": p}
        elif ("annual" in low or "yearly" in low or "/year" in low or "/yr" in low):
            p = extract_first_price(window)
            if p:
                parsed.setdefault("individual", {})["annual"] = p
        elif low in ("family", "family plan") and "family" not in parsed:
            p = extract_first_price(window)
            if p:
                parsed["family"] = {"monthly": p}
        elif low in ("student", "student plan") and "student" not in parsed:
            p = extract_first_price(window)
            if p:
                parsed["student"] = {"monthly": p}
        elif ("two-person" in low or "duo" in low) and "duo" not in parsed:
            p = extract_first_price(window)
            if p:
                parsed["duo"] = {"monthly": p}
        elif "premium lite" in low and "lite" not in parsed:
            p = extract_first_price(window)
            if p:
                parsed["lite"] = {"monthly": p}

    return parsed


def load_existing_prices() -> dict[str, Any]:
    if PRICES_JSON_PATH.exists():
        try:
            return json.loads(PRICES_JSON_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"updatedAt": None, "source": "内置基准数据", "liveCount": 0, "regions": []}


def fetch_community_overrides() -> dict[str, dict[str, Any]]:
    """尝试从公开社区 JSON 拉取补充价格，失败静默忽略。"""
    for url in COMMUNITY_SOURCES:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=8) as resp:
                if resp.status == 200:
                    payload = json.loads(resp.read().decode("utf-8"))
                    if isinstance(payload, dict) and isinstance(payload.get("regions"), list):
                        return {r["code"]: r for r in payload["regions"] if "code" in r}
        except Exception:
            continue
    return {}


def main() -> int:
    now_iso = dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat()
    payload = load_existing_prices()
    regions: list[dict[str, Any]] = payload.get("regions", [])

    if not regions:
        print("Error: prices.json 中没有基础地区列表，请先初始化 prices.json。", file=sys.stderr)
        return 1

    live_updated = 0
    mode_label = "代理直抓 YouTube 官网" if PROXY_URL_TEMPLATE else "基准数据 + 公开源自动校对"

    # 1. 如果配置了各国代理模板，并发抓取每个可用国家的 YouTube 官网实时价格
    if PROXY_URL_TEMPLATE:
        targets = [r for r in regions if r.get("status") != "unavailable"]
        print(f"[Proxy Mode] 开始并发抓取 {len(targets)} 个国家/地区的 YouTube Premium 官网定价...")

        def worker(region: dict[str, Any]) -> tuple[str, dict[str, Any]]:
            code = region["code"]
            html = fetch_youtube_premium_html(code)
            if not html:
                return code, {}
            return code, parse_youtube_plans_from_html(html)

        results: dict[str, dict[str, Any]] = {}
        with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
            for code, parsed in pool.map(worker, targets):
                if parsed:
                    results[code] = parsed

        for r in regions:
            parsed = results.get(r["code"])
            if not parsed:
                r["live"] = False
                continue
            plans = r.setdefault("plans", {})
            changed = False
            for plan_key, plan_vals in parsed.items():
                if not isinstance(plan_vals, dict):
                    continue
                target_plan = plans.setdefault(plan_key, {})
                for period_key, val in plan_vals.items():
                    if val is not None and val > 0:
                        target_plan[period_key] = val
                        changed = True
            if changed:
                r["live"] = True
                r["fetchedAt"] = now_iso
                live_updated += 1
        print(f"[Proxy Mode] 成功从官网实时更新 {live_updated}/{len(targets)} 个地区。")
    else:
        # 2. 无代理时，尝试公开社区源补充（不破坏现有完整数据）
        community = fetch_community_overrides()
        if community:
            for r in regions:
                ext = community.get(r["code"])
                if ext and isinstance(ext.get("plans"), dict):
                    r["plans"].update(ext["plans"])
                    r["live"] = True
                    r["fetchedAt"] = now_iso
                    live_updated += 1
        print(f"[Standard Mode] 未配置 PROXY_URL_TEMPLATE，已校对数据并刷新时间戳（实时更新 {live_updated} 个地区）。")

    payload["updatedAt"] = now_iso
    payload["source"] = mode_label
    payload["liveCount"] = live_updated
    payload["totalRegions"] = len(regions)

    PRICES_JSON_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"已写入 {PRICES_JSON_PATH}（updatedAt={now_iso}）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
