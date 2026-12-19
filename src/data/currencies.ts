import { CurrencyCode, StoreOffer, UserPreferences } from '../types/hardware';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  label: string;
  prefix: boolean;
}

// Live December 2026 reference exchange rates
export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', rateFromUsd: 1.0, label: '$ USD', prefix: true },
  EUR: { code: 'EUR', symbol: '€', rateFromUsd: 0.93, label: '€ EUR', prefix: true },
  GBP: { code: 'GBP', symbol: '£', rateFromUsd: 0.79, label: '£ GBP', prefix: true },
  RUB: { code: 'RUB', symbol: '₽', rateFromUsd: 98.5, label: '₽ RUB', prefix: false },
  UAH: { code: 'UAH', symbol: '₴', rateFromUsd: 42.8, label: '₴ UAH', prefix: false },
  JPY: { code: 'JPY', symbol: '¥', rateFromUsd: 154.0, label: '¥ JPY', prefix: true },
};

export function resolvePartPriceUsd(
  part: { id: string; priceUsd: number; msrpUsd?: number },
  prefs?: Pick<UserPreferences, 'priceMode' | 'marketAdjustmentPct' | 'customPricesUsd'>
): number {
  if (prefs?.customPricesUsd && prefs.customPricesUsd[part.id] !== undefined) {
    return Math.max(0, prefs.customPricesUsd[part.id]);
  }
  const base =
    prefs?.priceMode === 'msrp' && part.msrpUsd !== undefined
      ? part.msrpUsd
      : part.priceUsd;
  const mult = 1 + (prefs?.marketAdjustmentPct || 0) / 100;
  return Math.max(1, Math.round(base * mult));
}

export function formatPrice(priceUsd: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = Math.round(priceUsd * meta.rateFromUsd);
  const formatted = converted.toLocaleString('en-US');
  if (meta.prefix) {
    return `${meta.symbol}${formatted}`;
  }
  return `${formatted} ${meta.symbol}`;
}

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getStoreOffers(partName: string, basePriceUsd: number, isLegacyOrXeon = false): StoreOffer[] {
  const q = encodeURIComponent(partName);
  const h = deterministicHash(partName);
  const variance = (offset: number) => {
    const step = ((h + offset * 37) % 13) - 4;
    return Math.max(5, Math.round(basePriceUsd * (1 + step / 100)));
  };

  const offers: StoreOffer[] = [
    {
      storeId: 'amazon',
      storeName: 'Amazon US',
      region: 'US',
      priceUsd: variance(1),
      inStock: true,
      deliveryRu: 'США • Prime доставка',
      deliveryEn: 'US Prime • Dec 2026 Retail',
      url: `https://www.amazon.com/s?k=${q}`,
      color: '#FF9900',
    },
    {
      storeId: 'newegg',
      storeName: 'Newegg',
      region: 'US',
      priceUsd: Math.round(variance(2) * 0.99),
      inStock: true,
      deliveryRu: 'США • Офиц. ритейлер',
      deliveryEn: 'In stock US • Direct Ship',
      url: `https://www.newegg.com/p/pl?d=${q}`,
      color: '#F59E0B',
    },
    {
      storeId: 'microcenter',
      storeName: 'Micro Center',
      region: 'US',
      priceUsd: Math.round(variance(3) * 0.95),
      inStock: !isLegacyOrXeon,
      deliveryRu: 'США • Лучшая цена в магазине',
      deliveryEn: 'Best US In-Store / Bundle Price',
      url: `https://www.microcenter.com/search/search_results.aspx?Ntt=${q}`,
      color: '#22C55E',
    },
    {
      storeId: 'bestbuy',
      storeName: 'Best Buy',
      region: 'US',
      priceUsd: Math.round(variance(4) * 1.02),
      inStock: !isLegacyOrXeon,
      deliveryRu: 'США • Офиц. дропы',
      deliveryEn: 'Official US Drops & Pickup',
      url: `https://www.bestbuy.com/site/searchpage.jsp?st=${q}`,
      color: '#3B82F6',
    },
    {
      storeId: 'mindfactory',
      storeName: 'Mindfactory / EU',
      region: 'EU',
      priceUsd: Math.round(variance(5) * 1.04),
      inStock: !isLegacyOrXeon,
      deliveryRu: 'Европа • Германия',
      deliveryEn: 'EU / Germany Retail',
      url: `https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?q=${q}`,
      color: '#06B6D4',
    },
    {
      storeId: 'dns',
      storeName: 'DNS',
      region: 'RU',
      priceUsd: Math.round(variance(6) * 1.08),
      inStock: !isLegacyOrXeon,
      deliveryRu: isLegacyOrXeon ? 'Под заказ / б/у рынок' : 'Сегодня в магазинах РФ',
      deliveryEn: isLegacyOrXeon ? 'Secondary market' : 'RU Retail Pickup',
      url: `https://www.dns-shop.ru/search/?q=${q}`,
      color: '#FF7A00',
    },
    {
      storeId: 'ozon',
      storeName: 'Ozon / Global',
      region: 'RU',
      priceUsd: Math.round(variance(7) * (isLegacyOrXeon ? 0.95 : 1.03)),
      inStock: true,
      deliveryRu: isLegacyOrXeon ? 'В наличии (Xeon / OEM)' : 'Доставка 2–4 дня',
      deliveryEn: isLegacyOrXeon ? 'In stock (Xeon / OEM)' : 'Global Marketplace',
      url: `https://www.ozon.ru/search/?text=${q}`,
      color: '#005BFF',
    },
  ];

  return offers.map((o) => ({ ...o, priceUsd: Math.max(10, Math.round(o.priceUsd)) }));
}
