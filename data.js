// YouTube Premium 全球各地区参考定价数据（2025–2026 公开网页端订阅价基准）
// 价格单位均为对应地区本地货币（currency）
// plans:
//   individual: { monthly, annual }
//   family:     { monthly }  (最多 6 人共享：1 管理员 + 5 家庭成员)
//   student:    { monthly }
//   duo:        { monthly }  (双人版试点地区)
//   lite:       { monthly }  (Premium Lite 试点地区)
//   ios:        { monthly }  (Apple App Store 个人月付内购价)

export const CURRENCY_META = {
  USD: { name: '美元', symbol: '$', decimals: 2, popular: true },
  CNY: { name: '人民币', symbol: '¥', decimals: 2, popular: true },
  HKD: { name: '港币', symbol: 'HK$', decimals: 2, popular: true },
  TWD: { name: '新台币', symbol: 'NT$', decimals: 0, popular: true },
  EUR: { name: '欧元', symbol: '€', decimals: 2, popular: true },
  GBP: { name: '英镑', symbol: '£', decimals: 2, popular: true },
  JPY: { name: '日元', symbol: '¥', decimals: 0, popular: true },
  KRW: { name: '韩元', symbol: '₩', decimals: 0, popular: true },
  SGD: { name: '新加坡元', symbol: 'S$', decimals: 2, popular: true },
  CAD: { name: '加拿大元', symbol: 'C$', decimals: 2, popular: true },
  AUD: { name: '澳大利亚元', symbol: 'A$', decimals: 2, popular: true },
  CHF: { name: '瑞士法郎', symbol: 'CHF', decimals: 2, popular: false },
  INR: { name: '印度卢比', symbol: '₹', decimals: 0, popular: false },
  TRY: { name: '土耳其里拉', symbol: '₺', decimals: 2, popular: false },
  ARS: { name: '阿根廷比索', symbol: 'ARS', decimals: 0, popular: false },
  NGN: { name: '尼日利亚奈拉', symbol: '₦', decimals: 0, popular: false },
  PKR: { name: '巴基斯坦卢比', symbol: '₨', decimals: 0, popular: false },
  EGP: { name: '埃及镑', symbol: 'E£', decimals: 2, popular: false },
  UAH: { name: '乌克兰格里夫纳', symbol: '₴', decimals: 0, popular: false },
  PHP: { name: '菲律宾比索', symbol: '₱', decimals: 0, popular: false },
  VND: { name: '越南盾', symbol: '₫', decimals: 0, popular: false },
  IDR: { name: '印尼盾', symbol: 'Rp', decimals: 0, popular: false },
  MYR: { name: '马来西亚林吉特', symbol: 'RM', decimals: 2, popular: false },
  THB: { name: '泰铢', symbol: '฿', decimals: 0, popular: false },
  BRL: { name: '巴西雷亚尔', symbol: 'R$', decimals: 2, popular: false },
  MXN: { name: '墨西哥比索', symbol: 'MX$', decimals: 0, popular: false },
  ZAR: { name: '南非兰特', symbol: 'R', decimals: 2, popular: false },
  PLN: { name: '波兰兹罗提', symbol: 'zł', decimals: 2, popular: false },
  RON: { name: '罗马尼亚列伊', symbol: 'RON', decimals: 2, popular: false },
  HUF: { name: '匈牙利福林', symbol: 'Ft', decimals: 0, popular: false },
  CZK: { name: '捷克克朗', symbol: 'Kč', decimals: 0, popular: false },
  SEK: { name: '瑞典克朗', symbol: 'kr', decimals: 0, popular: false },
  NOK: { name: '挪威克朗', symbol: 'kr', decimals: 0, popular: false },
  DKK: { name: '丹麦克朗', symbol: 'kr', decimals: 0, popular: false },
  NZD: { name: '新西兰元', symbol: 'NZ$', decimals: 2, popular: false },
  COP: { name: '哥伦比亚比索', symbol: 'COP', decimals: 0, popular: false },
  CLP: { name: '智利比索', symbol: 'CLP', decimals: 0, popular: false },
  PEN: { name: '秘鲁索尔', symbol: 'S/', decimals: 2, popular: false },
  AED: { name: '阿联酋迪拉姆', symbol: 'AED', decimals: 2, popular: false },
  SAR: { name: '沙特里亚尔', symbol: 'SAR', decimals: 2, popular: false },
  ILS: { name: '以色列新谢克尔', symbol: '₪', decimals: 2, popular: false },
  KZT: { name: '哈萨克斯坦坚戈', symbol: '₸', decimals: 0, popular: false },
  BDT: { name: '孟加拉塔卡', symbol: '৳', decimals: 0, popular: false },
  KES: { name: '肯尼亚先令', symbol: 'KSh', decimals: 0, popular: false },
  GHS: { name: '加纳塞地', symbol: 'GH₵', decimals: 2, popular: false },
  RUB: { name: '俄罗斯卢布', symbol: '₽', decimals: 0, popular: false }
};

// 内置参考汇率（1 USD = X），页面启动后会尝试实时拉取最新汇率覆盖
export const FALLBACK_RATES_USD = {
  USD: 1,
  CNY: 7.26,
  HKD: 7.78,
  TWD: 32.45,
  EUR: 0.92,
  GBP: 0.785,
  JPY: 154.5,
  KRW: 1385,
  SGD: 1.34,
  CAD: 1.39,
  AUD: 1.54,
  CHF: 0.88,
  INR: 85.4,
  TRY: 36.2,
  ARS: 1085,
  NGN: 1580,
  PKR: 278.5,
  EGP: 50.6,
  UAH: 41.5,
  PHP: 58.2,
  VND: 25450,
  IDR: 16250,
  MYR: 4.45,
  THB: 34.2,
  BRL: 5.75,
  MXN: 20.1,
  ZAR: 18.3,
  PLN: 4.02,
  RON: 4.58,
  HUF: 382,
  CZK: 23.4,
  SEK: 10.65,
  NOK: 10.95,
  DKK: 6.87,
  NZD: 1.68,
  COP: 4250,
  CLP: 965,
  PEN: 3.74,
  AED: 3.6725,
  SAR: 3.75,
  ILS: 3.65,
  KZT: 512,
  BDT: 121.5,
  KES: 129,
  GHS: 15.2,
  RUB: 98.5
};

export const PLANS = [
  { id: 'individual', label: '个人版', sublabel: 'Individual', hasAnnual: true },
  { id: 'family', label: '家庭版（6人）', sublabel: 'Family', hasAnnual: false },
  { id: 'student', label: '学生版', sublabel: 'Student', hasAnnual: false },
  { id: 'duo', label: '双人版', sublabel: 'Two-Person', hasAnnual: false },
  { id: 'lite', label: 'Premium Lite', sublabel: '轻量无广告', hasAnnual: false },
  { id: 'ios', label: 'iOS 内购（个人）', sublabel: 'App Store', hasAnnual: false }
];

export const REGIONS = [
  {
    code: 'NG',
    name: '尼日利亚',
    en: 'Nigeria',
    continent: '非洲',
    currency: 'NGN',
    taxType: '含税',
    status: 'strict',
    riskNote: '强风控：需本地银行卡，极易触发跨区清退',
    plans: {
      individual: { monthly: 1700, annual: null },
      family: { monthly: 2800 },
      student: { monthly: 900 },
      ios: { monthly: 2200 }
    }
  },
  {
    code: 'PK',
    name: '巴基斯坦',
    en: 'Pakistan',
    continent: '亚洲',
    currency: 'PKR',
    taxType: '含税',
    status: 'strict',
    riskNote: '强风控：需本地支付方式，部分外卡可试但易掉区',
    plans: {
      individual: { monthly: 479, annual: null },
      family: { monthly: 899 },
      student: { monthly: 329 },
      ios: { monthly: 650 }
    }
  },
  {
    code: 'IN',
    name: '印度',
    en: 'India',
    continent: '亚洲',
    currency: 'INR',
    taxType: '含税',
    status: 'strict',
    riskNote: '强风控：需印度本地卡或礼品卡，已严查跨区订阅',
    plans: {
      individual: { monthly: 149, annual: 1490 },
      family: { monthly: 299 },
      student: { monthly: 89 },
      duo: { monthly: 219 },
      lite: { monthly: 89 },
      ios: { monthly: 195 }
    }
  },
  {
    code: 'EG',
    name: '埃及',
    en: 'Egypt',
    continent: '非洲',
    currency: 'EGP',
    taxType: '含税',
    status: 'strict',
    riskNote: '较严格：多轮涨价后仍属低价区，外卡成功率低',
    plans: {
      individual: { monthly: 89.99, annual: null },
      family: { monthly: 179.99 },
      student: { monthly: 49.99 },
      ios: { monthly: 119.99 }
    }
  },
  {
    code: 'BD',
    name: '孟加拉国',
    en: 'Bangladesh',
    continent: '亚洲',
    currency: 'BDT',
    taxType: '含税',
    status: 'available',
    riskNote: '中等风控：支持部分双币卡，无年付',
    plans: {
      individual: { monthly: 239, annual: null },
      family: { monthly: 449 },
      student: { monthly: 139 },
      ios: { monthly: 310 }
    }
  },
  {
    code: 'GH',
    name: '加纳',
    en: 'Ghana',
    continent: '非洲',
    currency: 'GHS',
    taxType: '含税',
    status: 'strict',
    riskNote: '较严格：本地发卡行验证趋严',
    plans: {
      individual: { monthly: 35, annual: null },
      family: { monthly: 65 },
      student: { monthly: 20 },
      ios: { monthly: 45 }
    }
  },
  {
    code: 'TR',
    name: '土耳其',
    en: 'Turkey',
    continent: '欧洲',
    currency: 'TRY',
    taxType: '含税',
    status: 'strict',
    riskNote: '强风控：多次涨价，需土区本地卡或 Apple 土区礼品卡',
    plans: {
      individual: { monthly: 119.99, annual: 1199.99 },
      family: { monthly: 239.99 },
      student: { monthly: 74.99 },
      ios: { monthly: 159.99 }
    }
  },
  {
    code: 'AR',
    name: '阿根廷',
    en: 'Argentina',
    continent: '美洲',
    currency: 'ARS',
    taxType: '另计外汇税',
    status: 'strict',
    riskNote: '强风控：频繁调价且严查非阿区发卡行',
    plans: {
      individual: { monthly: 4499, annual: null },
      family: { monthly: 10299 },
      student: { monthly: 2499 },
      ios: { monthly: 5899 }
    }
  },
  {
    code: 'VN',
    name: '越南',
    en: 'Vietnam',
    continent: '亚洲',
    currency: 'VND',
    taxType: '含税',
    status: 'available',
    riskNote: '中等风控：东南亚热门低价区，家庭车稳定度较高',
    plans: {
      individual: { monthly: 79000, annual: null },
      family: { monthly: 149000 },
      student: { monthly: 49000 },
      ios: { monthly: 105000 }
    }
  },
  {
    code: 'PH',
    name: '菲律宾',
    en: 'Philippines',
    continent: '亚洲',
    currency: 'PHP',
    taxType: '含税',
    status: 'available',
    riskNote: '中等风控：支持部分外卡与 GCash，价格友好',
    plans: {
      individual: { monthly: 189, annual: null },
      family: { monthly: 379 },
      student: { monthly: 115 },
      ios: { monthly: 249 }
    }
  },
  {
    code: 'KE',
    name: '肯尼亚',
    en: 'Kenya',
    continent: '非洲',
    currency: 'KES',
    taxType: '含税',
    status: 'available',
    riskNote: '中等风控：非洲低价备选区',
    plans: {
      individual: { monthly: 499, annual: null },
      family: { monthly: 949 },
      student: { monthly: 299 },
      ios: { monthly: 650 }
    }
  },
  {
    code: 'UA',
    name: '乌克兰',
    en: 'Ukraine',
    continent: '欧洲',
    currency: 'UAH',
    taxType: '含税',
    status: 'strict',
    riskNote: '强风控：欧洲最低价区之一，跨区审核严格',
    plans: {
      individual: { monthly: 149, annual: null },
      family: { monthly: 249 },
      student: { monthly: 79 },
      ios: { monthly: 199 }
    }
  },
  {
    code: 'ID',
    name: '印度尼西亚',
    en: 'Indonesia',
    continent: '亚洲',
    currency: 'IDR',
    taxType: '含税',
    status: 'available',
    riskNote: '中等风控：支持年付，印尼区家庭组较常见',
    plans: {
      individual: { monthly: 69000, annual: 690000 },
      family: { monthly: 139000 },
      student: { monthly: 41500 },
      ios: { monthly: 89000 }
    }
  },
  {
    code: 'ZA',
    name: '南非',
    en: 'South Africa',
    continent: '非洲',
    currency: 'ZAR',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：价格适中，支持主流国际信用卡',
    plans: {
      individual: { monthly: 81.99, annual: null },
      family: { monthly: 149.99 },
      student: { monthly: 45.99 },
      ios: { monthly: 109.99 }
    }
  },
  {
    code: 'KZ',
    name: '哈萨克斯坦',
    en: 'Kazakhstan',
    continent: '亚洲',
    currency: 'KZT',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：独联体区域稳定备选',
    plans: {
      individual: { monthly: 2700, annual: null },
      family: { monthly: 5100 },
      student: { monthly: 1550 },
      ios: { monthly: 3490 }
    }
  },
  {
    code: 'CO',
    name: '哥伦比亚',
    en: 'Colombia',
    continent: '美洲',
    currency: 'COP',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：拉美稳定低价区',
    plans: {
      individual: { monthly: 20900, annual: null },
      family: { monthly: 41900 },
      student: { monthly: 12500 },
      ios: { monthly: 27900 }
    }
  },
  {
    code: 'BR',
    name: '巴西',
    en: 'Brazil',
    continent: '美洲',
    currency: 'BRL',
    taxType: '含税',
    status: 'available',
    riskNote: '中等风控：支持年付，部分卡需验证 CPF 税号',
    plans: {
      individual: { monthly: 26.90, annual: 269.00 },
      family: { monthly: 53.90 },
      student: { monthly: 16.90 },
      ios: { monthly: 34.90 }
    }
  },
  {
    code: 'MY',
    name: '马来西亚',
    en: 'Malaysia',
    continent: '亚洲',
    currency: 'MYR',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：性价比与稳定性较均衡',
    plans: {
      individual: { monthly: 20.90, annual: null },
      family: { monthly: 41.90 },
      student: { monthly: 12.90 },
      ios: { monthly: 27.90 }
    }
  },
  {
    code: 'PE',
    name: '秘鲁',
    en: 'Peru',
    continent: '美洲',
    currency: 'PEN',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：南美标准定价区',
    plans: {
      individual: { monthly: 20.90, annual: null },
      family: { monthly: 31.90 },
      student: { monthly: 12.50 },
      ios: { monthly: 27.90 }
    }
  },
  {
    code: 'TH',
    name: '泰国',
    en: 'Thailand',
    continent: '亚洲',
    currency: 'THB',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：支持年付及 Premium Lite 试点',
    plans: {
      individual: { monthly: 179, annual: 1790 },
      family: { monthly: 359 },
      student: { monthly: 109 },
      lite: { monthly: 89 },
      ios: { monthly: 239 }
    }
  },
  {
    code: 'CL',
    name: '智利',
    en: 'Chile',
    continent: '美洲',
    currency: 'CLP',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：拉美主流可用区',
    plans: {
      individual: { monthly: 5500, annual: null },
      family: { monthly: 11000 },
      student: { monthly: 3300 },
      ios: { monthly: 7200 }
    }
  },
  {
    code: 'TW',
    name: '中国台湾',
    en: 'Taiwan',
    continent: '亚洲',
    currency: 'TWD',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：中文区体验友好，支持年付、双人版与 Lite',
    plans: {
      individual: { monthly: 199, annual: 1990 },
      family: { monthly: 479 },
      student: { monthly: 119 },
      duo: { monthly: 299 },
      lite: { monthly: 119 },
      ios: { monthly: 260 }
    }
  },
  {
    code: 'RO',
    name: '罗马尼亚',
    en: 'Romania',
    continent: '欧洲',
    currency: 'RON',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：欧盟内较低价区',
    plans: {
      individual: { monthly: 29, annual: null },
      family: { monthly: 55 },
      student: { monthly: 18 },
      ios: { monthly: 39 }
    }
  },
  {
    code: 'HU',
    name: '匈牙利',
    en: 'Hungary',
    continent: '欧洲',
    currency: 'HUF',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：中东欧标准定价',
    plans: {
      individual: { monthly: 2390, annual: null },
      family: { monthly: 4790 },
      student: { monthly: 1490 },
      ios: { monthly: 3190 }
    }
  },
  {
    code: 'PL',
    name: '波兰',
    en: 'Poland',
    continent: '欧洲',
    currency: 'PLN',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：欧盟常用高性价比区',
    plans: {
      individual: { monthly: 25.99, annual: 259.99 },
      family: { monthly: 46.99 },
      student: { monthly: 14.99 },
      ios: { monthly: 34.99 }
    }
  },
  {
    code: 'SA',
    name: '沙特阿拉伯',
    en: 'Saudi Arabia',
    continent: '中东',
    currency: 'SAR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：中东标准定价区',
    plans: {
      individual: { monthly: 26.99, annual: null },
      family: { monthly: 49.99 },
      student: { monthly: 15.99 },
      ios: { monthly: 34.99 }
    }
  },
  {
    code: 'AE',
    name: '阿联酋',
    en: 'United Arab Emirates',
    continent: '中东',
    currency: 'AED',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：支持国际主流信用卡',
    plans: {
      individual: { monthly: 26.99, annual: null },
      family: { monthly: 48.99 },
      student: { monthly: 15.99 },
      ios: { monthly: 34.99 }
    }
  },
  {
    code: 'MX',
    name: '墨西哥',
    en: 'Mexico',
    continent: '美洲',
    currency: 'MXN',
    taxType: '含税',
    status: 'available',
    riskNote: '常规风控：支持年付，北美邻近区',
    plans: {
      individual: { monthly: 159, annual: 1590 },
      family: { monthly: 319 },
      student: { monthly: 99 },
      ios: { monthly: 209 }
    }
  },
  {
    code: 'JP',
    name: '日本',
    en: 'Japan',
    continent: '亚洲',
    currency: 'JPY',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：汇率优势明显，支持年付，稳定性高',
    plans: {
      individual: { monthly: 1280, annual: 12800 },
      family: { monthly: 2280 },
      student: { monthly: 780 },
      ios: { monthly: 1680 }
    }
  },
  {
    code: 'CZ',
    name: '捷克',
    en: 'Czechia',
    continent: '欧洲',
    currency: 'CZK',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：欧盟标准定价',
    plans: {
      individual: { monthly: 209, annual: null },
      family: { monthly: 389 },
      student: { monthly: 129 },
      ios: { monthly: 279 }
    }
  },
  {
    code: 'CA',
    name: '加拿大',
    en: 'Canada',
    continent: '美洲',
    currency: 'CAD',
    taxType: '另计省税',
    status: 'available',
    riskNote: '低风控：价格不含各省 GST/HST，支持年付',
    plans: {
      individual: { monthly: 13.99, annual: 139.99 },
      family: { monthly: 22.99 },
      student: { monthly: 7.99 },
      ios: { monthly: 18.99 }
    }
  },
  {
    code: 'KR',
    name: '韩国',
    en: 'South Korea',
    continent: '亚洲',
    currency: 'KRW',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：韩国暂不提供家庭版与学生版',
    plans: {
      individual: { monthly: 14900, annual: null },
      family: { monthly: null },
      student: { monthly: null },
      ios: { monthly: 19500 }
    }
  },
  {
    code: 'HK',
    name: '中国香港',
    en: 'Hong Kong',
    continent: '亚洲',
    currency: 'HKD',
    taxType: '无消费税',
    status: 'available',
    riskNote: '低风控：港卡/外卡友好，支持双人版',
    plans: {
      individual: { monthly: 88, annual: null },
      family: { monthly: 208 },
      student: { monthly: 58 },
      duo: { monthly: 128 },
      ios: { monthly: 118 }
    }
  },
  {
    code: 'IL',
    name: '以色列',
    en: 'Israel',
    continent: '中东',
    currency: 'ILS',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：中东高价区',
    plans: {
      individual: { monthly: 41.90, annual: null },
      family: { monthly: 63.90 },
      student: { monthly: 23.90 },
      ios: { monthly: 54.90 }
    }
  },
  {
    code: 'SG',
    name: '新加坡',
    en: 'Singapore',
    continent: '亚洲',
    currency: 'SGD',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：2025–2026 已调价，支持 Premium Lite',
    plans: {
      individual: { monthly: 15.98, annual: null },
      family: { monthly: 31.98 },
      student: { monthly: 8.98 },
      lite: { monthly: 8.98 },
      ios: { monthly: 20.98 }
    }
  },
  {
    code: 'NZ',
    name: '新西兰',
    en: 'New Zealand',
    continent: '大洋洲',
    currency: 'NZD',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：大洋洲主流区',
    plans: {
      individual: { monthly: 19.99, annual: null },
      family: { monthly: 34.99 },
      student: { monthly: 11.49 },
      ios: { monthly: 25.99 }
    }
  },
  {
    code: 'PT',
    name: '葡萄牙',
    en: 'Portugal',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：欧元区相对低价',
    plans: {
      individual: { monthly: 11.99, annual: null },
      family: { monthly: 22.99 },
      student: { monthly: 6.99 },
      ios: { monthly: 15.99 }
    }
  },
  {
    code: 'FR',
    name: '法国',
    en: 'France',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：支持双人版试点',
    plans: {
      individual: { monthly: 12.99, annual: null },
      family: { monthly: 23.99 },
      student: { monthly: 7.99 },
      duo: { monthly: 19.99 },
      ios: { monthly: 16.99 }
    }
  },
  {
    code: 'SE',
    name: '瑞典',
    en: 'Sweden',
    continent: '欧洲',
    currency: 'SEK',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：北欧标准高价区',
    plans: {
      individual: { monthly: 149, annual: null },
      family: { monthly: 279 },
      student: { monthly: 89 },
      ios: { monthly: 195 }
    }
  },
  {
    code: 'NO',
    name: '挪威',
    en: 'Norway',
    continent: '欧洲',
    currency: 'NOK',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：北欧标准高价区',
    plans: {
      individual: { monthly: 159, annual: null },
      family: { monthly: 289 },
      student: { monthly: 95 },
      ios: { monthly: 209 }
    }
  },
  {
    code: 'AU',
    name: '澳大利亚',
    en: 'Australia',
    continent: '大洋洲',
    currency: 'AUD',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：支持年付及 Premium Lite',
    plans: {
      individual: { monthly: 22.99, annual: 229.99 },
      family: { monthly: 39.99 },
      student: { monthly: 13.49 },
      lite: { monthly: 11.99 },
      ios: { monthly: 29.99 }
    }
  },
  {
    code: 'NL',
    name: '荷兰',
    en: 'Netherlands',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：西欧高价区',
    plans: {
      individual: { monthly: 13.99, annual: null },
      family: { monthly: 25.99 },
      student: { monthly: 8.99 },
      ios: { monthly: 18.99 }
    }
  },
  {
    code: 'BE',
    name: '比利时',
    en: 'Belgium',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：西欧高价区',
    plans: {
      individual: { monthly: 13.99, annual: null },
      family: { monthly: 25.99 },
      student: { monthly: 8.99 },
      ios: { monthly: 18.99 }
    }
  },
  {
    code: 'AT',
    name: '奥地利',
    en: 'Austria',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：西欧高价区',
    plans: {
      individual: { monthly: 14.99, annual: null },
      family: { monthly: 27.99 },
      student: { monthly: 8.99 },
      ios: { monthly: 19.99 }
    }
  },
  {
    code: 'US',
    name: '美国',
    en: 'United States',
    continent: '美洲',
    currency: 'USD',
    taxType: '另计州税',
    status: 'available',
    riskNote: '低风控：全球基准价区，支持年付及 Premium Lite',
    plans: {
      individual: { monthly: 15.99, annual: 159.99 },
      family: { monthly: 26.99 },
      student: { monthly: 8.99 },
      lite: { monthly: 8.99 },
      ios: { monthly: 20.99 }
    }
  },
  {
    code: 'IE',
    name: '爱尔兰',
    en: 'Ireland',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：欧洲高价区',
    plans: {
      individual: { monthly: 15.99, annual: null },
      family: { monthly: 29.99 },
      student: { monthly: 9.99 },
      ios: { monthly: 20.99 }
    }
  },
  {
    code: 'DE',
    name: '德国',
    en: 'Germany',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：2026 调价至 €15.99，支持年付及 Premium Lite',
    plans: {
      individual: { monthly: 15.99, annual: 159.99 },
      family: { monthly: 29.99 },
      student: { monthly: 9.49 },
      lite: { monthly: 6.99 },
      ios: { monthly: 20.99 }
    }
  },
  {
    code: 'IT',
    name: '意大利',
    en: 'Italy',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：2026 同步欧洲调价',
    plans: {
      individual: { monthly: 15.99, annual: null },
      family: { monthly: 29.99 },
      student: { monthly: 9.49 },
      ios: { monthly: 20.99 }
    }
  },
  {
    code: 'ES',
    name: '西班牙',
    en: 'Spain',
    continent: '欧洲',
    currency: 'EUR',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：2026 同步欧洲调价',
    plans: {
      individual: { monthly: 15.99, annual: null },
      family: { monthly: 29.99 },
      student: { monthly: 9.49 },
      ios: { monthly: 20.99 }
    }
  },
  {
    code: 'GB',
    name: '英国',
    en: 'United Kingdom',
    continent: '欧洲',
    currency: 'GBP',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：欧洲第一梯队高价区，支持年付',
    plans: {
      individual: { monthly: 13.99, annual: 139.99 },
      family: { monthly: 24.99 },
      student: { monthly: 8.49 },
      ios: { monthly: 17.99 }
    }
  },
  {
    code: 'DK',
    name: '丹麦',
    en: 'Denmark',
    continent: '欧洲',
    currency: 'DKK',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：北欧高价区',
    plans: {
      individual: { monthly: 139, annual: null },
      family: { monthly: 259 },
      student: { monthly: 79 },
      ios: { monthly: 179 }
    }
  },
  {
    code: 'CH',
    name: '瑞士',
    en: 'Switzerland',
    continent: '欧洲',
    currency: 'CHF',
    taxType: '含税',
    status: 'available',
    riskNote: '低风控：全球最贵地区之一',
    plans: {
      individual: { monthly: 18.00, annual: null },
      family: { monthly: 33.90 },
      student: { monthly: 10.90 },
      ios: { monthly: 23.00 }
    }
  },
  // 以下为暂不可用地区（仅在“地区状态”视图展示）
  {
    code: 'CN',
    name: '中国大陆',
    en: 'China Mainland',
    continent: '亚洲',
    currency: 'CNY',
    taxType: '—',
    status: 'unavailable',
    riskNote: '服务未开放：YouTube 及 Premium 订阅均未在当地上线',
    plans: {}
  },
  {
    code: 'RU',
    name: '俄罗斯',
    en: 'Russia',
    continent: '欧洲',
    currency: 'RUB',
    taxType: '—',
    status: 'unavailable',
    riskNote: '暂停服务：Google 已暂停俄罗斯境内所有付费订阅与计费',
    plans: {}
  },
  {
    code: 'MO',
    name: '中国澳门',
    en: 'Macao',
    continent: '亚洲',
    currency: 'HKD',
    taxType: '—',
    status: 'unavailable',
    riskNote: '未单独开放：通常需切换至香港或其他支持地区订阅',
    plans: {}
  }
];
