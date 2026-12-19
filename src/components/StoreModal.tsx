import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, ShoppingBag, Sparkles, Store, X } from 'lucide-react';
import { CurrencyCode, Language } from '../types/hardware';
import { formatPrice, getStoreOffers } from '../data/currencies';
import { t } from '../data/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  partName: string;
  basePriceUsd: number;
  isLegacyOrXeon?: boolean;
  currency: CurrencyCode;
  lang: Language;
}

export const StoreModal: React.FC<Props> = ({
  open,
  onClose,
  partName,
  basePriceUsd,
  isLegacyOrXeon = false,
  currency,
  lang,
}) => {
  const offers = getStoreOffers(partName, basePriceUsd, isLegacyOrXeon).sort((a, b) => a.priceUsd - b.priceUsd);
  const bestPrice = offers[0]?.priceUsd ?? basePriceUsd;

  const openUrl = (url: string) => {
    if (window.buildSmartDesktop?.openExternal) {
      window.buildSmartDesktop.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="glass-panel-glow w-full max-w-2xl rounded-2xl overflow-hidden"
          >
            <div className="flex items-start justify-between p-5 border-b border-slate-800/80 bg-slate-900/50">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-1">
                  <Store className="w-3.5 h-3.5" />
                  {t(lang, 'storePricesTitle')}
                </div>
                <h3 className="font-display font-bold text-lg text-white">{partName}</h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[68vh] overflow-y-auto space-y-2.5">
              {offers.map((offer, idx) => {
                const isBest = offer.priceUsd === bestPrice && idx === 0;
                return (
                  <motion.div
                    key={offer.storeId}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                      isBest
                        ? 'bg-emerald-500/10 border-emerald-400/40'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0"
                        style={{ backgroundColor: `${offer.color}25`, border: `1px solid ${offer.color}60`, color: offer.color }}
                      >
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{offer.storeName}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                            {offer.region}
                          </span>
                          {isBest && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/40">
                              <Sparkles className="w-3 h-3" />
                              {t(lang, 'bestPrice')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {lang === 'ru' ? offer.deliveryRu : offer.deliveryEn}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 ml-auto">
                      <div className="text-right">
                        <div className="font-mono font-bold text-base text-white">
                          {formatPrice(offer.priceUsd, currency)}
                        </div>
                        <div className={`text-[11px] ${offer.inStock ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {offer.inStock
                            ? (lang === 'ru' ? 'В наличии' : 'In Stock')
                            : (lang === 'ru' ? 'Уточняйте / б/у' : 'Check availability')}
                        </div>
                      </div>
                      <button
                        onClick={() => openUrl(offer.url)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/30 transition cursor-pointer"
                      >
                        {t(lang, 'goToStore')}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
