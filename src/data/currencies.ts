import { CurrencyCode, StoreOffer } from '../types/hardware';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  label: string;
}

// December 2026 reference exchange rates
export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  RUB: { code: 'RUB', symbol: '₽', rateFromUsd: 96.5, label: '₽ RUB' },
  USD: { code: 'USD', symbol: '$', rateFromUsd: 1, label: '$ USD' },
  EUR: { code: 'EUR', symbol: '€', rateFromUsd: 0.92, label: '€ EUR' },
  UAH: { code: 'UAH', symbol: '₴', rateFromUsd: 42.4, label: '₴ UAH' },
};

export function formatPrice(priceUsd: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency];
  const converted = Math.round(priceUsd * meta.rateFromUsd);
  const formatted = converted.toLocaleString('ru-RU');
  if (currency === 'USD' || currency === 'EUR') {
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
    const step = ((h + offset * 37) % 13) - 4; // -4% to +8%
    return Math.max(5, Math.round(basePriceUsd * (1 + step / 100)));
  };

  const offers: StoreOffer[] = [
    {
      storeId: 'dns',
      storeName: 'DNS',
      region: 'RU',
      priceUsd: isLegacyOrXeon ? Math.round(basePriceUsd * 1.15) : variance(1) * 1.07,
      inStock: !isLegacyOrXeon,
      deliveryRu: isLegacyOrXeon ? 'Под заказ / б/у рынок' : 'Сегодня в магазинах',
      deliveryEn: isLegacyOrXeon ? 'Order / Secondary market' : 'In-store pickup today',
      url: `https://www.dns-shop.ru/search/?q=${q}`,
      color: '#FF7A00',
    },
    {
      storeId: 'citilink',
      storeName: 'Ситилинк',
      region: 'RU',
      priceUsd: variance(2) * 1.05,
      inStock: !isLegacyOrXeon,
      deliveryRu: 'Завтра, курьер / самовывоз',
      deliveryEn: 'Tomorrow delivery',
      url: `https://www.citilink.ru/search/?text=${q}`,
      color: '#FF5500',
    },
    {
      storeId: 'regard',
      storeName: 'Регард',
      region: 'RU',
      priceUsd: variance(3) * 1.03,
      inStock: true,
      deliveryRu: '1-2 дня по РФ',
      deliveryEn: '1-2 days shipping',
      url: `https://www.regard.ru/catalog?search=${q}`,
      color: '#2563EB',
    },
    {
      storeId: 'ozon',
      storeName: 'Ozon / Global',
      region: 'RU',
      priceUsd: isLegacyOrXeon ? variance(4) * 0.96 : variance(4) * 1.01,
      inStock: true,
      deliveryRu: isLegacyOrXeon ? 'Доступно (вкл. Xeon/OEM)' : '2-4 дня, кэшбэк',
      deliveryEn: isLegacyOrXeon ? 'In stock (incl. Xeon/OEM)' : '2-4 days delivery',
      url: `https://www.ozon.ru/search/?text=${q}`,
      color: '#005BFF',
    },
    {
      storeId: 'amazon',
      storeName: 'Amazon US',
      region: 'US',
      priceUsd: variance(5),
      inStock: true,
      deliveryRu: 'Офиц. MSRP США',
      deliveryEn: 'Official US Prime',
      url: `https://www.amazon.com/s?k=${q}`,
      color: '#FF9900',
    },
    {
      storeId: 'newegg',
      storeName: 'Newegg',
      region: 'US',
      priceUsd: variance(6) * 0.99,
      inStock: true,
      deliveryRu: 'США / Офиц. ритейлер',
      deliveryEn: 'In stock US',
      url: `https://www.newegg.com/p/pl?d=${q}`,
      color: '#F59E0B',
    },
    {
      storeId: 'microcenter',
      storeName: 'Micro Center',
      region: 'US',
      priceUsd: variance(7) * 0.97,
      inStock: !isLegacyOrXeon,
      deliveryRu: 'Лучшая цена (США)',
      deliveryEn: 'In-store bundle deal',
      url: `https://www.microcenter.com/search/search_results.aspx?Ntt=${q}`,
      color: '#06B6D4',
    },
  ];

  return offers.map((o) => ({ ...o, priceUsd: Math.max(10, Math.round(o.priceUsd)) }));
}
