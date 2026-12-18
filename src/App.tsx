import { useEffect, useMemo, useState } from 'react';
import { Check, Heart, Menu, Search, ShoppingBag, Tag } from 'lucide-react';
import { products, money, type Product } from './data/products';
import ShopScreen from './components/ShopScreen';
import BagScreen from './components/BagScreen';
import CouponsScreen from './components/CouponsScreen';
import CheckoutScreen from './components/CheckoutScreen';
import SuccessScreen from './components/SuccessScreen';

/* ---------- Shared types (components import these with `import type`) ---------- */
export type Line = { productId: string; qty: number; variant: string };
export type DetailedLine = Line & { product: Product };
export type Screen = 'shop' | 'bag' | 'coupons' | 'checkout' | 'success';
export type Coupon = {
  code: string;
  title: string;
  description: string;
  min: number;
  kind: 'flat' | 'percent';
  value: number;
  cap?: number;
  /** Human-readable date shown in the UI */
  expiry: string;
  /** ISO date (YYYY-MM-DD). Coupon is valid through the end of this day. */
  expiresOn: string;
};
export type Order = {
  id: string;
  amount: number;
  method: string;
  date: Date;
  items: Line[];
  address: string;
};

/* ---------- Coupons ---------- */
const coupons: Coupon[] = [
  {
    code: 'SOLID200',
    title: 'Flat ₹200 off',
    description: 'A little something for your first rotation.',
    min: 1499,
    kind: 'flat',
    value: 200,
    expiry: '31 Dec 2026',
    expiresOn: '2026-12-31',
  },
  {
    code: 'DROP15',
    title: '15% off your order',
    description: 'A fresh drop deserves a better price.',
    min: 1999,
    kind: 'percent',
    value: 15,
    cap: 300,
    expiry: '25 Dec 2026',
    expiresOn: '2026-12-25',
  },
  {
    code: 'MOVE500',
    title: 'Flat ₹500 off',
    description: 'For the ones who go all in.',
    min: 3999,
    kind: 'flat',
    value: 500,
    expiry: '20 Dec 2026',
    expiresOn: '2026-12-20',
  },
  {
    code: 'EXTRA10',
    title: '10% off up to ₹200',
    description: 'A little extra on everyday essentials.',
    min: 1000,
    kind: 'percent',
    value: 10,
    cap: 200,
    expiry: '28 Dec 2026',
    expiresOn: '2026-12-28',
  },
  {
    code: 'CREW300',
    title: 'Flat ₹300 off',
    description: 'More pieces. More possibilities.',
    min: 2499,
    kind: 'flat',
    value: 300,
    expiry: '18 Dec 2026',
    expiresOn: '2026-12-18',
  },
];

const isExpired = (c: Coupon) => new Date() > new Date(`${c.expiresOn}T23:59:59`);

const couponDiscount = (c: Coupon, subtotal: number) =>
  Math.min(c.kind === 'flat' ? c.value : Math.round((subtotal * c.value) / 100), c.cap ?? Infinity);

const read = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function App() {
  const [screen, setScreen] = useState<Screen>('shop');
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [bag, setBag] = useState<Line[]>(() => read('solid-bag', []));
  const [applied, setApplied] = useState<string | null>(() => {
    // Drop a saved coupon that has expired since it was applied
    const saved = read<string | null>('solid-coupon', null);
    return coupons.some((c) => c.code === saved && !isExpired(c)) ? saved : null;
  });
  const [wishlist, setWishlist] = useState<string[]>(() => read('solid-wishlist', []));
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState('');
  const [lastRemoved, setLastRemoved] = useState<Line | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setCatalogueLoading(false), 550);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => localStorage.setItem('solid-bag', JSON.stringify(bag)), [bag]);
  useEffect(() => localStorage.setItem('solid-coupon', JSON.stringify(applied)), [applied]);
  useEffect(() => localStorage.setItem('solid-wishlist', JSON.stringify(wishlist)), [wishlist]);

  /* ---------- Derived pricing ---------- */
  const lines = useMemo<DetailedLine[]>(
    () =>
      bag
        .map((l) => ({ ...l, product: products.find((p) => p.id === l.productId)! }))
        .filter((l) => l.product),
    [bag],
  );
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const mrp = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
  const productDiscount = mrp - subtotal;
  const count = lines.reduce((s, l) => s + l.qty, 0);

  const liveCoupons = coupons.filter((c) => !isExpired(c));
  const coupon = liveCoupons.find((c) => c.code === applied);
  const couponValue = coupon && subtotal >= coupon.min ? couponDiscount(coupon, subtotal) : 0;
  const bestCoupon = liveCoupons
    .filter((c) => subtotal >= c.min)
    .sort((a, b) => couponDiscount(b, subtotal) - couponDiscount(a, subtotal))[0]?.code;

  const delivery = subtotal === 0 || subtotal - couponValue >= 1000 ? 0 : 49;
  const total = Math.max(0, subtotal - couponValue + delivery);
  const saving = productDiscount + couponValue;

  /* ---------- Actions ---------- */
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const go = (s: Screen) => {
    setScreen(s);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToBag = (p: Product, variant: string) => {
    setBag((old) => {
      const i = old.findIndex((x) => x.productId === p.id && x.variant === variant);
      return i < 0
        ? [...old, { productId: p.id, qty: 1, variant }]
        : old.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x));
    });
    notify(`${p.name} added to your bag`);
  };

  const changeQty = (id: string, variant: string, delta: number) =>
    setBag((old) =>
      old
        .map((x) =>
          x.productId === id && x.variant === variant ? { ...x, qty: x.qty + delta } : x,
        )
        .filter((x) => x.qty > 0),
    );

  const changeVariant = (id: string, from: string, to: string) =>
    setBag((old) => {
      const moving = old.find((x) => x.productId === id && x.variant === from);
      if (!moving || from === to) return old;
      const existing = old.find((x) => x.productId === id && x.variant === to);
      // If the target size is already in the bag, merge instead of creating a duplicate line
      return existing
        ? old
            .filter((x) => !(x.productId === id && x.variant === from))
            .map((x) => (x === existing ? { ...x, qty: x.qty + moving.qty } : x))
        : old.map((x) => (x === moving ? { ...x, variant: to } : x));
    });

  const removeLine = (id: string, variant: string) => {
    const item = bag.find((x) => x.productId === id && x.variant === variant);
    if (item) setLastRemoved(item);
    setBag((old) => old.filter((x) => !(x.productId === id && x.variant === variant)));
    notify('Item removed');
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    setBag((b) => [...b, lastRemoved]);
    setLastRemoved(null);
    notify('Item restored');
  };

  /** Returns an error message, or null when the coupon was applied. */
  const applyCoupon = (code: string): string | null => {
    const c = coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
    if (!c) return 'That code doesn’t look right. Check it and try again.';
    if (isExpired(c)) return `${c.code} expired on ${c.expiry}.`;
    if (subtotal < c.min) return `Add ${money(c.min - subtotal)} more to unlock this offer.`;
    setApplied(c.code);
    go('bag');
    notify(`${c.code} applied — ${money(couponDiscount(c, subtotal))} saved`);
    return null;
  };

  const toggleWish = (id: string) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const placeOrder = (o: Omit<Order, 'items'>) => {
    setOrder({ ...o, items: bag });
    go('success');
  };

  const finish = () => {
    setBag([]);
    setApplied(null);
    setOrder(null);
    go('shop');
    notify('You’re all set. See you on the next drop.');
  };

  /* ---------- Shared UI ---------- */
  const header = (
    <header className="header">
      <button
        className="mobile-menu icon-btn"
        onClick={() => setMobileMenu(!mobileMenu)}
        aria-label="Open menu"
      >
        <Menu />
      </button>
      <button className="wordmark" onClick={() => go('shop')}>
        SØLID<span>®</span>
      </button>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <button onClick={() => go('shop')} className={screen === 'shop' ? 'active' : ''}>
          Shop
        </button>
        <button
          onClick={() => {
            setCategory('All');
            go('shop');
          }}
        >
          New in <i>NEW</i>
        </button>
        <button
          onClick={() => {
            setCategory('Sneakers');
            go('shop');
          }}
        >
          Sneakers
        </button>
        <button
          onClick={() => {
            setCategory('Clothing');
            go('shop');
          }}
        >
          Apparel
        </button>
        <button onClick={() => notify('SØLID — independent street culture.')}>Our story</button>
      </nav>
      <div className="head-actions">
        <label className="searchbox">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (screen !== 'shop') go('shop');
            }}
            placeholder="Search the drop"
            aria-label="Search the drop"
          />
        </label>
        <button
          className="icon-btn wish-head"
          onClick={() => notify(`${wishlist.length} saved pieces`)}
          aria-label="Wishlist"
        >
          <Heart />
        </button>
        <button className="bag-head" onClick={() => go('bag')} aria-label={`Bag, ${count} items`}>
          <ShoppingBag size={19} />
          <span>{count}</span>
        </button>
      </div>
    </header>
  );

  const footer = (
    <footer className="footer">
      <span>© SØLID® 2026 — INDEPENDENT STREET CULTURE</span>
      <span>Made with ❤️ by Shaurya Sehgal</span>
      <span>BUILT DIFFERENT. / WORN EVERYWHERE.</span>
    </footer>
  );

  const summary = (
    <div className="summary">
      <div className="summary-title">
        <h3>THE DAMAGE</h3>
        <span>{count} ITEMS</span>
      </div>
      <div className="price-row">
        <span>Subtotal</span>
        <b>{money(subtotal)}</b>
      </div>
      <div className="price-row">
        <span>Product discount</span>
        <b className="green">−{money(productDiscount)}</b>
      </div>
      {couponValue > 0 && (
        <div className="price-row">
          <span>Coupon · {applied}</span>
          <b className="green">−{money(couponValue)}</b>
        </div>
      )}
      <div className="price-row">
        <span>Delivery</span>
        <b>{delivery === 0 ? <em className="green">FREE</em> : money(delivery)}</b>
      </div>
      <div className="summary-total">
        <span>Amount payable</span>
        <strong>{money(total)}</strong>
      </div>
      {saving > 0 && (
        <div className="saving">
          <Tag size={15} /> YOU’RE SAVING {money(saving)}
        </div>
      )}
    </div>
  );

  return (
    <div className="app">
      {header}

      {screen === 'shop' && (
        <ShopScreen
          loading={catalogueLoading}
          category={category}
          setCategory={setCategory}
          query={query}
          setQuery={setQuery}
          wishlist={wishlist}
          onToggleWish={toggleWish}
          onAdd={addToBag}
        />
      )}

      {screen === 'bag' && (
        <BagScreen
          lines={lines}
          count={count}
          subtotal={subtotal}
          couponValue={couponValue}
          applied={applied}
          coupon={coupon}
          summary={summary}
          lastRemoved={lastRemoved}
          onQty={changeQty}
          onVariant={changeVariant}
          onRemove={removeLine}
          onUndo={undoRemove}
          onDismissUndo={() => setLastRemoved(null)}
          onRemoveCoupon={() => {
            setApplied(null);
            notify('Coupon removed');
          }}
          go={go}
        />
      )}

      {screen === 'coupons' && (
        <CouponsScreen
          coupons={liveCoupons}
          subtotal={subtotal}
          applied={applied}
          bestCoupon={bestCoupon}
          onApply={applyCoupon}
          go={go}
        />
      )}

      {screen === 'checkout' && (
        <CheckoutScreen
          lines={lines}
          count={count}
          total={total}
          summary={summary}
          notify={notify}
          onPlaced={placeOrder}
          go={go}
        />
      )}

      {screen === 'success' && order && <SuccessScreen order={order} onFinish={finish} />}

      {footer}
      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}
