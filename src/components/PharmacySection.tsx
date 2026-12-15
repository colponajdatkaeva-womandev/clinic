import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CreditCard,
  QrCode,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  CABINETS,
  PHARMACY_ITEMS,
  PharmacyCategoryKey,
  PharmacyItem,
  formatSom,
} from '../data/clinicData';
import { Lang, TRANSLATIONS } from '../data/translations';
import { ClinicImage } from './ClinicImage';
import { notifyClinic, startCheckout, useCheckoutReturn } from '../lib/payments';
import { QrPaymentModal } from './QrPaymentModal';

type CategoryFilter = 'all' | PharmacyCategoryKey;

const CATEGORY_KEYS: CategoryFilter[] = [
  'all',
  'cardio',
  'vitamins',
  'therapy',
  'recovery',
];

interface PharmacySectionProps {
  lang: Lang;
}

export function PharmacySection({ lang }: PharmacySectionProps) {
  const t = TRANSLATIONS[lang].pharmacy;
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [orderError, setOrderError] = useState('');
  const [orderCode, setOrderCode] = useState<string | null>(null);
  const [paidSom, setPaidSom] = useState<number | null>(null);
  const [qrSent, setQrSent] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const checkoutReturn = useCheckoutReturn('pharmacy');

  useEffect(() => {
    if (!checkoutReturn) return;
    if (checkoutReturn.status === 'success') {
      setOrderCode(checkoutReturn.metadata.code || 'RX-0000');
      setPaidSom(checkoutReturn.amountTotalSom ?? 0);
    } else {
      setOrderError(checkoutReturn.status === 'cancel' ? t.payCancelled : t.payFailed);
    }
    document.getElementById('pharmacy')?.scrollIntoView({ behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutReturn]);

  const pharmacyCabinet = CABINETS.find((c) => c.id === 'pharmacy')!;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PHARMACY_ITEMS.filter((item) => {
      const matchesCat = category === 'all' || item.categoryKey === category;
      const matchesQuery =
        !q ||
        item.name[lang].toLowerCase().includes(q) ||
        item.manufacturer[lang].toLowerCase().includes(q) ||
        item.form[lang].toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query, lang]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = PHARMACY_ITEMS.find((p) => p.id === id);
        return item && qty > 0 ? { item, qty } : null;
      })
      .filter((entry): entry is { item: PharmacyItem; qty: number } => entry !== null);
  }, [cart]);

  const totalSom = cartItems.reduce(
    (sum, entry) => sum + entry.item.priceSom * entry.qty,
    0
  );

  const updateQty = (id: string, delta: number) => {
    setOrderCode(null);
    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const validateOrder = (): boolean => {
    setOrderError('');
    if (cartItems.length === 0) {
      setOrderError(t.errEmpty);
      return false;
    }
    if (customerName.trim().length < 2) {
      setOrderError(t.errName);
      return false;
    }
    const digits = customerPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      setOrderError(t.errPhone);
      return false;
    }
    return true;
  };

  const handlePayOnline = async () => {
    if (!validateOrder()) return;
    setPaying(true);
    try {
      await startCheckout({
        kind: 'pharmacy',
        items: cartItems.map(({ item, qty }) => ({ id: item.id, qty })),
        name: customerName.trim(),
        phone: customerPhone.trim(),
        lang,
      });
    } catch (err) {
      console.error(err);
      setOrderError(t.payFailed);
      setPaying(false);
    }
  };

  const handlePayQr = () => {
    if (!validateOrder()) return;
    setQrCode(`RX-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const pharmacyPayload = () => ({
    kind: 'pharmacy' as const,
    items: cartItems.map(({ item, qty }) => ({ id: item.id, qty })),
    name: customerName.trim(),
    phone: customerPhone.trim(),
  });

  const handleQrReceiptSent = () => {
    if (!qrCode) return;
    notifyClinic({ ...pharmacyPayload(), payment: 'qr', code: qrCode });
    setPaidSom(null);
    setQrSent(true);
    setOrderCode(qrCode);
    setQrCode(null);
  };

  const handleReserveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateOrder()) return;
    setPaidSom(null);
    setQrSent(false);

    const randomCode = `RX-${Math.floor(1000 + Math.random() * 9000)}`;
    notifyClinic({ ...pharmacyPayload(), payment: 'clinic', code: randomCode });
    setOrderCode(randomCode);
  };

  return (
    <section id="pharmacy" className="py-16 sm:py-24 bg-[#f5f9fa] border-t border-[#d4e3e6]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch mb-12">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#0d6e66] mb-3">
              {t.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#062128] text-balance mb-4">
              {t.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#3b575f] leading-relaxed mb-6">
              {t.description}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#d4e3e6] text-xs sm:text-sm">
              <div>
                <div className="font-semibold text-[#062128]">{t.coldChainTitle}</div>
                <div className="text-[#49636a] mt-0.5">{t.coldChainSub}</div>
              </div>
              <div>
                <div className="font-semibold text-[#062128] tabular-nums">
                  {pharmacyCabinet.hours}
                </div>
                <div className="text-[#49636a] mt-0.5">{t.dailyHoursSub}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#d4e3e6] bg-[#e8f1f3]">
            <ClinicImage
              src={pharmacyCabinet.image}
              alt={pharmacyCabinet.imageAlt[lang]}
              title={pharmacyCabinet.shortTitle[lang]}
              className="w-full h-full min-h-[260px] max-h-[360px] object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Catalog Column */}
          <div className="lg:col-span-8 bg-white border border-[#d4e3e6] rounded-xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#e8f1f3]">
              <div className="flex items-center gap-1.5 p-1 bg-[#e8f1f3] rounded-lg overflow-x-auto">
                {CATEGORY_KEYS.map((catKey) => (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setCategory(catKey)}
                    className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      category === catKey
                        ? 'bg-[#09303a] text-white'
                        : 'text-[#3b575f] hover:text-[#062128]'
                    }`}
                  >
                    {t.categories[catKey]}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64 shrink-0">
                <Search className="w-4 h-4 text-[#49636a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchAria}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#f5f9fa] border border-[#d4e3e6] rounded-lg text-[#062128] placeholder:text-[#688188] focus:outline-none focus:border-[#0d6e66]"
                />
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <div className="py-12 text-center text-sm text-[#49636a]">
                {t.emptyResult}
              </div>
            ) : (
              <div className="divide-y divide-[#e8f1f3]">
                {filteredItems.map((item) => {
                  const qty = cart[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="text-base font-semibold text-[#062128]">
                          {item.name[lang]}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#49636a]">
                          <span>{item.form[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.manufacturer[lang]}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.prescriptionRequired ? t.rxRequired : t.otc}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <span className="font-mono text-sm sm:text-base font-medium text-[#062128] tabular-nums whitespace-nowrap">
                          {formatSom(item.priceSom, lang)}
                        </span>

                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#09303a] bg-[#e8f1f3] hover:bg-[#0d6e66] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.addToCart}
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 border border-[#0d6e66] rounded-lg p-0.5 bg-[#f5f9fa]">
                            <button
                              type="button"
                              aria-label={`-1 ${item.name[lang]}`}
                              onClick={() => updateQty(item.id, -1)}
                              className="w-7 h-7 inline-flex items-center justify-center rounded text-[#062128] hover:bg-[#e8f1f3] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-[#062128]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`+1 ${item.name[lang]}`}
                              onClick={() => updateQty(item.id, 1)}
                              className="w-7 h-7 inline-flex items-center justify-center rounded text-[#062128] hover:bg-[#e8f1f3] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pharmacy Pickup Reservation Panel */}
          <div className="lg:col-span-4 bg-white border border-[#d4e3e6] rounded-xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#e8f1f3]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#0d6e66]" />
                <h3 className="font-display text-lg font-semibold text-[#062128]">
                  {t.cartTitle}
                </h3>
              </div>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCart({});
                    setOrderCode(null);
                  }}
                  aria-label={t.clearCart}
                  className="text-xs text-[#49636a] hover:text-[#062128] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.clearCart}</span>
                </button>
              )}
            </div>

            {orderCode ? (
              <div className="py-6 space-y-4">
                <div className="w-10 h-10 rounded-lg bg-[#dff0ee] text-[#0d6e66] flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-[#0d6e66] font-medium">
                    {t.orderAccepted}
                  </div>
                  <div className="font-mono text-2xl font-semibold text-[#062128] tabular-nums mt-1">
                    {orderCode}
                  </div>
                  <p className="text-sm text-[#3b575f] mt-2 leading-relaxed">
                    {t.orderInstruction}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#e8f1f3] flex items-center justify-between text-sm">
                  <span className="text-[#49636a]">
                    {paidSom !== null ? t.paidOnline : qrSent ? t.qrPending : t.payAtPharmacy}
                  </span>
                  <span className="font-mono font-semibold text-[#062128] tabular-nums">
                    {formatSom(paidSom ?? totalSom, lang)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOrderCode(null);
                    setPaidSom(null);
                    setQrSent(false);
                    setCart({});
                    setCustomerName('');
                    setCustomerPhone('');
                  }}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-[#09303a] bg-[#e8f1f3] hover:bg-[#d4e3e6] rounded-lg transition-colors cursor-pointer"
                >
                  {t.newOrder}
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserveSubmit} className="pt-4 space-y-4">
                {cartItems.length === 0 ? (
                  <p className="text-sm text-[#49636a] py-4 leading-relaxed">
                    {t.emptyCartHint}
                  </p>
                ) : (
                  <ul className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                    {cartItems.map(({ item, qty }) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <span className="text-[#0b2329] truncate">
                          {item.name[lang]} × {qty}
                        </span>
                        <span className="font-mono text-[#062128] tabular-nums shrink-0">
                          {formatSom(item.priceSom * qty, lang)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-3 border-t border-[#e8f1f3] flex items-center justify-between text-sm font-semibold text-[#062128]">
                  <span>{t.total}</span>
                  <span className="font-mono tabular-nums">
                    {formatSom(totalSom, lang)}
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label
                      htmlFor="pharmacy-name"
                      className="block text-xs font-medium text-[#3b575f] mb-1"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="pharmacy-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="w-full px-3 py-2 text-sm bg-[#f5f9fa] border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="pharmacy-phone"
                      className="block text-xs font-medium text-[#3b575f] mb-1"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="pharmacy-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+996 555 88-40-10"
                      className="w-full px-3 py-2 text-sm bg-[#f5f9fa] border border-[#d4e3e6] rounded-lg text-[#062128] focus:outline-none focus:border-[#0d6e66]"
                    />
                  </div>
                </div>

                {orderError && (
                  <p role="alert" className="text-xs font-medium text-[#9e2a2b]">
                    {orderError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handlePayQr}
                  disabled={paying}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#09303a] hover:bg-[#0d6e66] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <QrCode className="w-4 h-4" />
                  {t.qrBtn}
                </button>
                <button
                  type="button"
                  onClick={handlePayOnline}
                  disabled={paying}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0d6e66] hover:bg-[#09303a] rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  <CreditCard className="w-4 h-4" />
                  {paying ? t.redirecting : t.payOnlineBtn}
                </button>
                <button
                  type="submit"
                  disabled={paying}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-[#09303a] bg-[#e8f1f3] hover:bg-[#d4e3e6] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {t.reserveBtn}
                </button>
                <p className="text-[11px] text-[#49636a] leading-relaxed">
                  {t.testModeNote}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
      <QrPaymentModal
        lang={lang}
        open={qrCode !== null}
        amountSom={totalSom}
        code={qrCode ?? ''}
        details={[
          ...cartItems.map(({ item, qty }) => `${item.name[lang]} × ${qty}`),
          `${customerName.trim()}, ${customerPhone.trim()}`,
        ]}
        onClose={() => setQrCode(null)}
        onReceiptSent={handleQrReceiptSent}
      />
    </section>
  );
}
