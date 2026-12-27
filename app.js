import { CURRENCY_META, FALLBACK_RATES_USD, PLANS, REGIONS as FALLBACK_REGIONS } from './data.js';

const FX_API_URL = 'https://open.er-api.com/v6/latest/USD';
const PRICES_JSON_URL = './prices.json';

const state = {
  view: 'plans',            // 'plans' | 'compare' | 'rates' | 'regions'
  plan: 'individual',       // PLANS[].id
  billing: 'monthly',       // 'monthly' | 'annual'
  displayCurrency: 'USD',
  search: '',
  currencyFilter: 'ALL',
  secondaryFilter: 'ALL',
  sortKey: null,
  sortDir: 'asc',
  regions: FALLBACK_REGIONS,
  priceUpdatedAt: null,
  priceSource: '内置兜底数据',
  priceIsFallback: true,
  priceLiveCount: 0,
  rates: { ...FALLBACK_RATES_USD },
  fxUpdatedAt: null,
  fxSource: '内置参考汇率',
  fxIsFallback: true
};

// DOM 引用
const els = {
  displayCurrency: document.getElementById('display-currency'),
  priceStatus: document.getElementById('price-status'),
  priceStatusText: document.getElementById('price-status-text'),
  fxStatus: document.getElementById('fx-status'),
  fxStatusText: document.getElementById('fx-status-text'),
  refreshFxBtn: document.getElementById('refresh-fx'),
  refreshFxLabel: document.getElementById('refresh-fx-label'),

  viewTabs: Array.from(document.querySelectorAll('.view-tab')),
  viewIndicator: document.getElementById('view-indicator'),

  workspace: document.getElementById('workspace'),
  planSidebar: document.getElementById('plan-sidebar'),
  planList: document.getElementById('plan-list'),
  mobilePlanWrap: document.getElementById('mobile-plan-wrap'),
  planSelect: document.getElementById('plan-select'),

  recordCount: document.getElementById('record-count'),
  billingToggle: document.getElementById('billing-toggle'),
  billingIndicator: document.getElementById('billing-indicator'),
  billingBtns: Array.from(document.querySelectorAll('.billing-btn')),

  searchInput: document.getElementById('search-input'),
  searchClear: document.getElementById('search-clear'),
  searchKbd: document.getElementById('search-kbd'),
  currencyFilterWrap: document.getElementById('currency-filter-wrap'),
  currencyFilter: document.getElementById('currency-filter'),
  secondaryFilterWrap: document.getElementById('secondary-filter-wrap'),
  secondaryFilter: document.getElementById('secondary-filter'),
  clearFiltersBtn: document.getElementById('clear-filters'),

  tableHead: document.getElementById('table-head'),
  tableBody: document.getElementById('table-body'),
  emptyState: document.getElementById('empty-state'),
  emptyClearBtn: document.getElementById('empty-clear-btn')
};

/* ---------------- 汇率换算与格式化工具 ---------------- */

function convert(amount, fromCurrency, toCurrency) {
  if (amount == null || Number.isNaN(amount)) return null;
  if (fromCurrency === toCurrency) return amount;
  const fromRate = state.rates[fromCurrency];
  const toRate = state.rates[toCurrency];
  if (!fromRate || !toRate) return null;
  return (amount / fromRate) * toRate;
}

function formatNumber(value, decimals = 2) {
  if (value == null || Number.isNaN(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

function formatLocalPrice(value, currency) {
  if (value == null) return '—';
  const meta = CURRENCY_META[currency];
  const decimals = meta ? meta.decimals : 2;
  return formatNumber(value, decimals);
}

function formatDisplayPrice(value) {
  if (value == null) return '—';
  const meta = CURRENCY_META[state.displayCurrency];
  const decimals = meta && meta.decimals === 0 && value >= 100 ? 0 : 2;
  return formatNumber(value, decimals);
}

function formatUtc8Time(date) {
  const utc8 = new Date(date.getTime() + (8 * 60 + date.getTimezoneOffset()) * 60000);
  const mm = String(utc8.getMonth() + 1).padStart(2, '0');
  const dd = String(utc8.getDate()).padStart(2, '0');
  const hh = String(utc8.getHours()).padStart(2, '0');
  const mi = String(utc8.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}（UTC+8）`;
}

function getUsBaseline(planId, billing) {
  const us = state.regions.find((r) => r.code === 'US');
  if (!us || !us.plans[planId]) return null;
  const raw = billing === 'annual' ? us.plans[planId].annual : us.plans[planId].monthly;
  if (raw == null) return null;
  return convert(raw, 'USD', state.displayCurrency);
}

/* ---------------- 动态拉取最新价格与实时汇率 ---------------- */

async function fetchLatestPrices() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`${PRICES_JSON_URL}?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && Array.isArray(data.regions) && data.regions.length > 0) {
      state.regions = data.regions;
      state.priceUpdatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();
      state.priceSource = data.source || 'prices.json 动态同步';
      state.priceLiveCount = Number(data.liveCount || 0);
      state.priceIsFallback = false;
    } else {
      throw new Error('Empty prices payload');
    }
  } catch {
    state.regions = FALLBACK_REGIONS;
    state.priceUpdatedAt = null;
    state.priceSource = '内置兜底数据（prices.json 暂不可达）';
    state.priceIsFallback = true;
  }
}

async function fetchExchangeRatesOnly() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(FX_API_URL, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.result === 'success' && data.rates) {
      state.rates = { ...FALLBACK_RATES_USD, ...data.rates };
      state.fxUpdatedAt = data.time_last_update_unix
        ? new Date(data.time_last_update_unix * 1000)
        : new Date();
      state.fxSource = 'ExchangeRate-API 实时汇率';
      state.fxIsFallback = false;
    } else {
      throw new Error('Unexpected response');
    }
  } catch {
    state.fxUpdatedAt = new Date();
    state.fxSource = '内置参考汇率（实时接口暂不可达）';
    state.fxIsFallback = true;
  }
}

async function refreshAllData() {
  els.refreshFxBtn.disabled = true;
  els.refreshFxBtn.classList.add('is-loading');
  els.refreshFxLabel.textContent = '正在刷新';

  await Promise.all([fetchLatestPrices(), fetchExchangeRatesOnly()]);

  els.refreshFxBtn.disabled = false;
  els.refreshFxBtn.classList.remove('is-loading');
  els.refreshFxLabel.textContent = '刷新数据';
  updateStatusUI();
  populateFiltersForView();
  renderTable();
}

function updateStatusUI() {
  const priceTimeStr = state.priceUpdatedAt ? formatUtc8Time(state.priceUpdatedAt) : '内置基准';
  els.priceStatusText.textContent = `价格更新：${priceTimeStr}`;
  els.priceStatus.classList.toggle('is-fallback', state.priceIsFallback);
  const liveSuffix = state.priceLiveCount > 0 ? `｜实时官网直抓 ${state.priceLiveCount} 区` : '';
  els.priceStatus.title = `数据源：${state.priceSource}${liveSuffix}｜更新于 ${priceTimeStr}`;

  const fxTimeStr = state.fxUpdatedAt ? formatUtc8Time(state.fxUpdatedAt) : '内置参考';
  els.fxStatusText.textContent = `汇率更新：${fxTimeStr}`;
  els.fxStatus.classList.toggle('is-fallback', state.fxIsFallback);
  els.fxStatus.title = `数据源：${state.fxSource}｜更新于 ${fxTimeStr}`;
}

/* ---------------- 控件初始化 ---------------- */

function initDisplayCurrencySelect() {
  const codes = Object.keys(CURRENCY_META);
  const popular = codes.filter((c) => CURRENCY_META[c].popular);
  const others = codes.filter((c) => !CURRENCY_META[c].popular).sort();

  const frag = document.createDocumentFragment();
  const addGroup = (label, list) => {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const code of list) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = `${code} · ${CURRENCY_META[code].name}`;
      group.appendChild(opt);
    }
    frag.appendChild(group);
  };

  addGroup('常用币种', popular);
  addGroup('更多币种', others);
  els.displayCurrency.innerHTML = '';
  els.displayCurrency.appendChild(frag);
  els.displayCurrency.value = state.displayCurrency;
}

function initPlanControls() {
  els.planList.innerHTML = '';
  els.planSelect.innerHTML = '';

  for (const plan of PLANS) {
    // 桌面端侧边栏
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plan-btn';
    btn.dataset.plan = plan.id;
    btn.textContent = plan.label;
    btn.addEventListener('click', () => selectPlan(plan.id));
    li.appendChild(btn);
    els.planList.appendChild(li);

    // 移动端下拉
    const opt = document.createElement('option');
    opt.value = plan.id;
    opt.textContent = plan.label;
    els.planSelect.appendChild(opt);
  }
}

function populateFiltersForView() {
  // 币种筛选
  if (state.view === 'plans' || state.view === 'compare') {
    els.currencyFilterWrap.hidden = false;
    const usedCurrencies = Array.from(
      new Set(state.regions.filter((r) => r.status !== 'unavailable').map((r) => r.currency))
    ).sort();

    els.currencyFilter.innerHTML = '<option value="ALL">全部币种</option>';
    for (const code of usedCurrencies) {
      const opt = document.createElement('option');
      opt.value = code;
      const meta = CURRENCY_META[code];
      opt.textContent = meta ? `${code} · ${meta.name}` : code;
      els.currencyFilter.appendChild(opt);
    }
    els.currencyFilter.value = usedCurrencies.includes(state.currencyFilter) ? state.currencyFilter : 'ALL';
    state.currencyFilter = els.currencyFilter.value;
  } else {
    els.currencyFilterWrap.hidden = true;
    state.currencyFilter = 'ALL';
  }

  // 二级筛选
  if (state.view === 'plans' || state.view === 'compare') {
    els.secondaryFilterWrap.hidden = false;
    const continents = ['亚洲', '欧洲', '美洲', '非洲', '大洋洲', '中东'];
    els.secondaryFilter.innerHTML = '<option value="ALL">全部大洲</option>';
    for (const c of continents) {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      els.secondaryFilter.appendChild(opt);
    }
    els.secondaryFilter.value = continents.includes(state.secondaryFilter) ? state.secondaryFilter : 'ALL';
    state.secondaryFilter = els.secondaryFilter.value;
  } else if (state.view === 'regions') {
    els.secondaryFilterWrap.hidden = false;
    els.secondaryFilter.innerHTML = `
      <option value="ALL">全部状态</option>
      <option value="available">正常可用</option>
      <option value="strict">强风控区</option>
      <option value="unavailable">暂不可用</option>
    `;
    if (!['ALL', 'available', 'strict', 'unavailable'].includes(state.secondaryFilter)) {
      state.secondaryFilter = 'ALL';
    }
    els.secondaryFilter.value = state.secondaryFilter;
  } else {
    els.secondaryFilterWrap.hidden = true;
    state.secondaryFilter = 'ALL';
  }
}

/* ---------------- 液态滑块位置同步 ---------------- */

function updateIndicator(indicatorEl, activeBtn) {
  if (!indicatorEl || !activeBtn || activeBtn.hidden || activeBtn.offsetWidth === 0) {
    if (indicatorEl) indicatorEl.style.opacity = '0';
    return;
  }
  indicatorEl.style.opacity = '1';
  indicatorEl.style.width = `${activeBtn.offsetWidth}px`;
  indicatorEl.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
}

function updateBillingIndicator() {
  const activeBtn = els.billingBtns.find((b) => b.dataset.billing === state.billing && !b.hidden);
  if (!activeBtn || els.billingToggle.hidden) return;
  els.billingIndicator.style.opacity = '1';
  els.billingIndicator.style.width = `${activeBtn.offsetWidth}px`;
  els.billingIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 3}px)`;
}

/* ---------------- 视图 / 套餐 / 周期 切换 ---------------- */

function selectView(viewId) {
  state.view = viewId;
  state.sortKey = null;
  state.sortDir = 'asc';
  state.secondaryFilter = 'ALL';
  state.currencyFilter = 'ALL';

  els.viewTabs.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.view === viewId);
  });
  const activeTab = els.viewTabs.find((b) => b.dataset.view === viewId);
  updateIndicator(els.viewIndicator, activeTab);

  const showSidebar = viewId === 'plans';
  els.planSidebar.hidden = !showSidebar;
  els.workspace.classList.toggle('is-full', !showSidebar);
  els.mobilePlanWrap.classList.toggle('is-visible', showSidebar);

  // 搜索框提示随视图变化
  if (viewId === 'rates') {
    els.searchInput.placeholder = '搜索币种代码或名称（如 JPY、日元）';
  } else {
    els.searchInput.placeholder = '搜索国家、地区或币种';
  }

  syncPlanAndBillingUI();
  populateFiltersForView();
  renderTable();
}

function selectPlan(planId) {
  state.plan = planId;
  const planObj = PLANS.find((p) => p.id === planId);
  if (!planObj?.hasAnnual && state.billing === 'annual') {
    state.billing = 'monthly';
  }
  state.sortKey = null;
  state.sortDir = 'asc';
  syncPlanAndBillingUI();
  renderTable();
}

function selectBilling(billing) {
  state.billing = billing;
  state.sortKey = null;
  state.sortDir = 'asc';
  syncPlanAndBillingUI();
  renderTable();
}

function syncPlanAndBillingUI() {
  const planObj = PLANS.find((p) => p.id === state.plan);

  els.planList.querySelectorAll('.plan-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.plan === state.plan);
  });
  els.planSelect.value = state.plan;

  const showBilling = state.view === 'plans';
  els.billingToggle.hidden = !showBilling;

  if (showBilling) {
    const annualBtn = els.billingBtns.find((b) => b.dataset.billing === 'annual');
    if (annualBtn) {
      annualBtn.hidden = !planObj?.hasAnnual;
    }
    els.billingBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.billing === state.billing);
    });
    requestAnimationFrame(updateBillingIndicator);
  }
}

/* ---------------- 表格列定义与行构建 ---------------- */

function getColumnsAndRows() {
  const dc = state.displayCurrency;
  const query = state.search.trim().toLowerCase();

  const matchesSearchRegion = (r) => {
    if (!query) return true;
    const cMeta = CURRENCY_META[r.currency];
    return (
      r.name.toLowerCase().includes(query) ||
      r.en.toLowerCase().includes(query) ||
      r.code.toLowerCase().includes(query) ||
      r.currency.toLowerCase().includes(query) ||
      (cMeta && cMeta.name.toLowerCase().includes(query))
    );
  };

  // 1. 订阅套餐视图
  if (state.view === 'plans') {
    const planId = state.plan;
    const isAnnual = state.billing === 'annual';
    const isFamily = planId === 'family';
    const usBase = getUsBaseline(planId, state.billing);

    const eligible = state.regions.filter((r) => {
      const p = r.plans[planId];
      if (!p) return false;
      const val = isAnnual ? p.annual : p.monthly;
      return val != null;
    });

    const filtered = eligible.filter((r) => {
      if (!matchesSearchRegion(r)) return false;
      if (state.currencyFilter !== 'ALL' && r.currency !== state.currencyFilter) return false;
      if (state.secondaryFilter !== 'ALL' && r.continent !== state.secondaryFilter) return false;
      return true;
    });

    let columns;
    let defaultSortKey;

    if (planId === 'individual' && !isAnnual) {
      defaultSortKey = 'converted';
      columns = [
        { key: 'name', label: '国家 / 地区', type: 'region' },
        { key: 'currency', label: '币种', type: 'currency' },
        { key: 'taxType', label: '税制', type: 'text' },
        { key: 'localMonthly', label: '月付原价', type: 'localPrice', isNum: true },
        { key: 'localAnnual', label: '年付原价', type: 'localPrice', isNum: true },
        { key: 'converted', label: `月付折算 (${dc})`, type: 'displayPrice', isNum: true },
        { key: 'vsUs', label: '对比美区', type: 'save', isNum: true }
      ];
    } else if (planId === 'individual' && isAnnual) {
      defaultSortKey = 'convertedMonthly';
      columns = [
        { key: 'name', label: '国家 / 地区', type: 'region' },
        { key: 'currency', label: '币种', type: 'currency' },
        { key: 'taxType', label: '税制', type: 'text' },
        { key: 'localAnnual', label: '年付原价', type: 'localPrice', isNum: true },
        { key: 'localPerMonth', label: '折合月价', type: 'localPriceCalc', isNum: true },
        { key: 'convertedAnnual', label: `年付折算 (${dc})`, type: 'displayPrice', isNum: true },
        { key: 'convertedMonthly', label: `月均折算 (${dc})`, type: 'displayPrice', isNum: true }
      ];
    } else if (isFamily) {
      defaultSortKey = 'perPersonConverted';
      columns = [
        { key: 'name', label: '国家 / 地区', type: 'region' },
        { key: 'currency', label: '币种', type: 'currency' },
        { key: 'taxType', label: '税制', type: 'text' },
        { key: 'localMonthly', label: '家庭月价', type: 'localPrice', isNum: true },
        { key: 'perPersonLocal', label: '人均原价 (÷6)', type: 'localPriceCalc', isNum: true },
        { key: 'converted', label: `家庭折算 (${dc})`, type: 'displayPrice', isNum: true },
        { key: 'perPersonConverted', label: `人均折算 (${dc})`, type: 'displayPrice', isNum: true }
      ];
    } else {
      defaultSortKey = 'converted';
      columns = [
        { key: 'name', label: '国家 / 地区', type: 'region' },
        { key: 'currency', label: '币种', type: 'currency' },
        { key: 'taxType', label: '税制', type: 'text' },
        { key: 'localMonthly', label: '本地月价', type: 'localPrice', isNum: true },
        { key: 'converted', label: `月付折算 (${dc})`, type: 'displayPrice', isNum: true },
        { key: 'vsUs', label: '对比美区', type: 'save', isNum: true }
      ];
    }

    const rows = filtered.map((r) => {
      const p = r.plans[planId];
      const localMonthly = p.monthly ?? null;
      const localAnnual = p.annual ?? null;
      const converted = convert(localMonthly, r.currency, dc);
      const convertedAnnual = convert(localAnnual, r.currency, dc);
      const localPerMonth = localAnnual != null ? localAnnual / 12 : null;
      const convertedMonthly = convertedAnnual != null ? convertedAnnual / 12 : null;
      const perPersonLocal = localMonthly != null ? localMonthly / 6 : null;
      const perPersonConverted = converted != null ? converted / 6 : null;
      const activeConverted = isAnnual ? convertedAnnual : converted;
      const vsUs =
        usBase && activeConverted != null ? ((activeConverted - usBase) / usBase) * 100 : null;

      return {
        region: r,
        name: r.name,
        code: r.code,
        currency: r.currency,
        taxType: r.taxType,
        localMonthly,
        localAnnual,
        localPerMonth,
        converted,
        convertedAnnual,
        convertedMonthly,
        perPersonLocal,
        perPersonConverted,
        vsUs
      };
    });

    return { columns, rows, totalCount: eligible.length, defaultSortKey };
  }

  // 2. 人均对比视图
  if (state.view === 'compare') {
    const eligible = state.regions.filter((r) => r.status !== 'unavailable' && r.plans.individual?.monthly != null);
    const filtered = eligible.filter((r) => {
      if (!matchesSearchRegion(r)) return false;
      if (state.currencyFilter !== 'ALL' && r.currency !== state.currencyFilter) return false;
      if (state.secondaryFilter !== 'ALL' && r.continent !== state.secondaryFilter) return false;
      return true;
    });

    const columns = [
      { key: 'name', label: '国家 / 地区', type: 'region' },
      { key: 'currency', label: '币种', type: 'currency' },
      { key: 'indMonth', label: `个人月付 (${dc})`, type: 'displayPrice', isNum: true },
      { key: 'indYearAvg', label: `年付月均 (${dc})`, type: 'displayPrice', isNum: true },
      { key: 'famPerPerson', label: `家庭人均÷6 (${dc})`, type: 'displayPrice', isNum: true },
      { key: 'stuMonth', label: `学生月付 (${dc})`, type: 'displayPrice', isNum: true }
    ];

    const rows = filtered.map((r) => {
      const indMonth = convert(r.plans.individual?.monthly, r.currency, dc);
      const indYearAvg =
        r.plans.individual?.annual != null
          ? convert(r.plans.individual.annual / 12, r.currency, dc)
          : null;
      const famPerPerson =
        r.plans.family?.monthly != null
          ? convert(r.plans.family.monthly / 6, r.currency, dc)
          : null;
      const stuMonth = convert(r.plans.student?.monthly, r.currency, dc);

      return {
        region: r,
        name: r.name,
        code: r.code,
        currency: r.currency,
        indMonth,
        indYearAvg,
        famPerPerson,
        stuMonth
      };
    });

    return { columns, rows, totalCount: eligible.length, defaultSortKey: 'famPerPerson' };
  }

  // 3. 汇率视图
  if (state.view === 'rates') {
    const allCodes = Object.keys(CURRENCY_META);
    const filteredCodes = allCodes.filter((code) => {
      if (!query) return true;
      const meta = CURRENCY_META[code];
      return code.toLowerCase().includes(query) || meta.name.toLowerCase().includes(query);
    });

    const columns = [
      { key: 'code', label: '币种', type: 'rateCurrency' },
      { key: 'rate', label: `1 ${dc} =`, type: 'rateVal', isNum: true },
      { key: 'inverse', label: `1 单位 = (${dc})`, type: 'rateVal', isNum: true }
    ];

    const rows = filteredCodes.map((code) => {
      const rate = convert(1, dc, code);
      const inverse = convert(1, code, dc);
      return {
        code,
        name: CURRENCY_META[code].name,
        rate,
        inverse
      };
    });

    return { columns, rows, totalCount: allCodes.length, defaultSortKey: 'code' };
  }

  // 4. 地区状态视图
  const eligible = state.regions;
  const filtered = eligible.filter((r) => {
    if (!matchesSearchRegion(r)) return false;
    if (state.secondaryFilter !== 'ALL' && r.status !== state.secondaryFilter) return false;
    return true;
  });

  const columns = [
    { key: 'name', label: '国家 / 地区', type: 'region' },
    { key: 'status', label: '服务状态', type: 'status' },
    { key: 'hasAnnual', label: '年付支持', type: 'text' },
    { key: 'hasFamily', label: '家庭版', type: 'text' },
    { key: 'riskNote', label: '订阅与风控备注', type: 'note' }
  ];

  const rows = filtered.map((r) => ({
    region: r,
    name: r.name,
    code: r.code,
    status: r.status,
    hasAnnual: r.plans.individual?.annual != null ? '支持' : '—',
    hasFamily: r.plans.family?.monthly != null ? '支持' : '—',
    riskNote: r.riskNote
  }));

  return { columns, rows, totalCount: eligible.length, defaultSortKey: 'name' };
}

/* ---------------- 排序与渲染 ---------------- */

function sortRows(rows, sortKey, sortDir) {
  const dir = sortDir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = a[sortKey];
    const vb = b[sortKey];
    const aNull = va == null || va === '—';
    const bNull = vb == null || vb === '—';
    if (aNull && bNull) return 0;
    if (aNull) return 1;
    if (bNull) return -1;

    if (typeof va === 'number' && typeof vb === 'number') {
      return (va - vb) * dir;
    }
    return String(va).localeCompare(String(vb), 'zh-CN') * dir;
  });
}

function renderTable() {
  const { columns, rows, totalCount, defaultSortKey } = getColumnsAndRows();
  const activeSortKey = state.sortKey || defaultSortKey;
  const sortedRows = sortRows(rows, activeSortKey, state.sortDir);

  // 更新记录数
  const hasActiveFilters =
    state.search.trim() !== '' ||
    state.currencyFilter !== 'ALL' ||
    state.secondaryFilter !== 'ALL';

  els.recordCount.textContent = hasActiveFilters
    ? `${sortedRows.length} / ${totalCount} 条记录`
    : `${totalCount} 条记录`;
  els.clearFiltersBtn.disabled = !hasActiveFilters;

  // 渲染表头
  const headTr = document.createElement('tr');
  for (const col of columns) {
    const th = document.createElement('th');
    if (col.isNum) th.classList.add('is-num');
    const isSorted = col.key === activeSortKey;
    if (isSorted) th.classList.add('is-sorted');

    const arrow = isSorted ? (state.sortDir === 'asc' ? '▲' : '▼') : '↕';
    th.innerHTML = `<span class="th-inner"><span>${col.label}</span><span class="sort-arrow">${arrow}</span></span>`;
    th.addEventListener('click', () => {
      if (activeSortKey === col.key) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = col.key;
        state.sortDir = 'asc';
      }
      renderTable();
    });
    headTr.appendChild(th);
  }
  els.tableHead.innerHTML = '';
  els.tableHead.appendChild(headTr);

  // 空状态处理
  els.tableBody.innerHTML = '';
  if (sortedRows.length === 0) {
    els.emptyState.hidden = false;
    return;
  }
  els.emptyState.hidden = true;

  // 渲染表格体
  const frag = document.createDocumentFragment();
  sortedRows.forEach((row, idx) => {
    const tr = document.createElement('tr');
    for (const col of columns) {
      const td = document.createElement('td');
      const val = row[col.key];
      if (col.isNum) td.classList.add('is-num');
      if (col.key === activeSortKey && col.isNum) td.classList.add('is-sorted-col');

      if (col.type === 'region') {
        td.innerHTML = `
          <div class="region-cell">
            <span class="row-index">${idx + 1}</span>
            <div class="region-text">
              <span class="region-name">${row.name}</span>
              <span class="region-code">${row.code}</span>
            </div>
          </div>
        `;
      } else if (col.type === 'currency') {
        td.innerHTML = `<span class="currency-code">${row.currency}</span>`;
      } else if (col.type === 'rateCurrency') {
        td.innerHTML = `
          <div class="region-cell">
            <span class="row-index">${idx + 1}</span>
            <div class="region-text">
              <span class="region-name">${row.name}</span>
              <span class="region-code">${row.code}</span>
            </div>
          </div>
        `;
      } else if (col.type === 'localPrice') {
        if (val == null) {
          td.textContent = '—';
          td.classList.add('is-muted');
        } else {
          td.textContent = formatLocalPrice(val, row.currency);
        }
      } else if (col.type === 'localPriceCalc') {
        if (val == null) {
          td.textContent = '—';
          td.classList.add('is-muted');
        } else {
          const text = formatLocalPrice(val, row.currency);
          td.innerHTML = `${text}<sup class="calc-mark" title="按周期或人数均摊计算，未舍入值：${val.toFixed(6)}">†</sup>`;
        }
      } else if (col.type === 'displayPrice') {
        if (val == null) {
          td.textContent = '—';
          td.classList.add('is-muted');
        } else {
          const text = formatDisplayPrice(val);
          const isConverted = row.currency !== state.displayCurrency || col.key.includes('PerPerson') || col.key.includes('Monthly') || col.key.includes('YearAvg');
          if (isConverted) {
            td.innerHTML = `${text}<sup class="calc-mark" title="按当前汇率换算，未舍入值：${val.toFixed(6)} ${state.displayCurrency}">†</sup>`;
          } else {
            td.textContent = text;
          }
        }
      } else if (col.type === 'save') {
        if (val == null) {
          td.textContent = '—';
          td.classList.add('is-muted');
        } else if (Math.abs(val) < 0.05) {
          td.innerHTML = `<span class="save-badge is-neutral">基准</span>`;
        } else if (val < 0) {
          td.innerHTML = `<span class="save-badge">${val.toFixed(1)}%</span>`;
        } else {
          td.innerHTML = `<span class="save-badge is-higher">+${val.toFixed(1)}%</span>`;
        }
      } else if (col.type === 'rateVal') {
        if (val == null) {
          td.textContent = '—';
          td.classList.add('is-muted');
        } else {
          const decimals = val >= 100 ? 2 : val >= 1 ? 4 : 6;
          td.textContent = formatNumber(val, decimals);
        }
      } else if (col.type === 'status') {
        const map = {
          available: { cls: 'is-available', text: '正常可用' },
          strict: { cls: 'is-strict', text: '强风控区' },
          unavailable: { cls: 'is-unavailable', text: '暂不可用' }
        };
        const info = map[val] || map.available;
        td.innerHTML = `<span class="status-pill ${info.cls}">${info.text}</span>`;
      } else if (col.type === 'note') {
        td.classList.add('note-cell');
        td.textContent = val || '—';
      } else {
        td.textContent = val ?? '—';
        if (val === '—' || val == null) td.classList.add('is-muted');
      }

      tr.appendChild(td);
    }
    frag.appendChild(tr);
  });

  els.tableBody.appendChild(frag);
}

/* ---------------- 事件绑定 ---------------- */

function clearAllFilters() {
  state.search = '';
  state.currencyFilter = 'ALL';
  state.secondaryFilter = 'ALL';
  els.searchInput.value = '';
  els.searchClear.hidden = true;
  els.currencyFilter.value = 'ALL';
  els.secondaryFilter.value = 'ALL';
  renderTable();
}

function bindEvents() {
  els.displayCurrency.addEventListener('change', (e) => {
    state.displayCurrency = e.target.value;
    renderTable();
  });

  els.refreshFxBtn.addEventListener('click', refreshAllData);

  els.viewTabs.forEach((btn) => {
    btn.addEventListener('click', () => selectView(btn.dataset.view));
  });

  els.planSelect.addEventListener('change', (e) => selectPlan(e.target.value));

  els.billingBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectBilling(btn.dataset.billing));
  });

  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    els.searchClear.hidden = state.search.length === 0;
    renderTable();
  });

  els.searchClear.addEventListener('click', () => {
    state.search = '';
    els.searchInput.value = '';
    els.searchClear.hidden = true;
    els.searchInput.focus();
    renderTable();
  });

  els.currencyFilter.addEventListener('change', (e) => {
    state.currencyFilter = e.target.value;
    renderTable();
  });

  els.secondaryFilter.addEventListener('change', (e) => {
    state.secondaryFilter = e.target.value;
    renderTable();
  });

  els.clearFiltersBtn.addEventListener('click', clearAllFilters);
  els.emptyClearBtn.addEventListener('click', clearAllFilters);

  // `/` 快捷键聚焦搜索框，`Esc` 清空或失焦
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== els.searchInput && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      e.preventDefault();
      els.searchInput.focus();
    } else if (e.key === 'Escape' && document.activeElement === els.searchInput) {
      if (state.search) {
        state.search = '';
        els.searchInput.value = '';
        els.searchClear.hidden = true;
        renderTable();
      } else {
        els.searchInput.blur();
      }
    }
  });

  window.addEventListener('resize', () => {
    const activeTab = els.viewTabs.find((b) => b.dataset.view === state.view);
    updateIndicator(els.viewIndicator, activeTab);
    updateBillingIndicator();
  });
}

/* ---------------- 启动初始化 ---------------- */

function init() {
  initDisplayCurrencySelect();
  initPlanControls();
  bindEvents();
  selectView('plans');
  updateStatusUI();
  refreshAllData();

  // 确保字体和布局稳定后液态滑块精确落位
  requestAnimationFrame(() => {
    const activeTab = els.viewTabs.find((b) => b.dataset.view === state.view);
    updateIndicator(els.viewIndicator, activeTab);
    updateBillingIndicator();
  });
}

init();
