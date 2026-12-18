import type { ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { money } from '../data/products';
import type { Coupon, DetailedLine, Line, Screen } from '../App';

type Props = {
  lines: DetailedLine[];
  count: number;
  subtotal: number;
  couponValue: number;
  applied: string | null;
  coupon?: Coupon;
  summary: ReactNode;
  lastRemoved: Line | null;
  onQty: (id: string, variant: string, delta: number) => void;
  onVariant: (id: string, from: string, to: string) => void;
  onRemove: (id: string, variant: string) => void;
  onUndo: () => void;
  onDismissUndo: () => void;
  onRemoveCoupon: () => void;
  go: (s: Screen) => void;
};

export default function BagScreen({
  lines,
  count,
  subtotal,
  couponValue,
  applied,
  coupon,
  summary,
  lastRemoved,
  onQty,
  onVariant,
  onRemove,
  onUndo,
  onDismissUndo,
  onRemoveCoupon,
  go,
}: Props) {
  const afterCoupon = subtotal - couponValue;
  const freeDelivery = afterCoupon >= 1000;

  return (
    <main className="page-wrap">
      <div className="breadcrumb">
        <button onClick={() => go('shop')}>SHOP</button>
        <ChevronRight size={13} /> YOUR BAG
      </div>

      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR PICKS / {String(count).padStart(2, '0')}</div>
          <h1>
            THE <em>BAG.</em>
          </h1>
        </div>
        <button className="text-link" onClick={() => go('shop')}>
          CONTINUE SHOPPING <ArrowUpRight size={16} />
        </button>
      </div>

      {!lines.length ? (
        <div className="empty-state">
          <div className="empty-mark">
            <ShoppingBag size={34} />
          </div>
          <div className="eyebrow">NOTHING IN HERE. YET.</div>
          <h2>
            ROOM FOR
            <br />
            <em>SOMETHING GOOD.</em>
          </h2>
          <p>Your next everyday favourite is waiting.</p>
          <button className="dark-btn" onClick={() => go('shop')}>
            EXPLORE THE DROP <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <div className="bag-layout">
          <div className="bag-items">
            {lines.map(({ product: p, qty: q, variant: v }) => (
              <article className="bag-item" key={p.id + v}>
                <img src={p.image} alt={p.name} loading="lazy" decoding="async" />
                <div className="bag-item-info">
                  <div className="product-meta">
                    <span>{p.brand}</span>
                    <span>{p.category}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <label className="variant-select">
                    SIZE / {v}
                    <select value={v} onChange={(e) => onVariant(p.id, v, e.target.value)}>
                      {p.variants.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <div className="qty-control">
                    <button onClick={() => onQty(p.id, v, -1)} aria-label="Decrease quantity">
                      <Minus size={14} />
                    </button>
                    <b>{q}</b>
                    <button onClick={() => onQty(p.id, v, 1)} aria-label="Increase quantity">
                      <Plus size={14} />
                    </button>
                  </div>
                  <button className="remove-link" onClick={() => onRemove(p.id, v)}>
                    <Trash2 size={13} /> REMOVE
                  </button>
                </div>
                <div className="bag-item-price">
                  <b>{money(p.price * q)}</b>
                  <del>{money(p.mrp * q)}</del>
                </div>
              </article>
            ))}

            {lastRemoved && (
              <div className="undo-row">
                Piece removed from your bag. <button onClick={onUndo}>UNDO</button>
                <button className="dismiss" onClick={onDismissUndo} aria-label="Dismiss">
                  <X size={14} />
                </button>
              </div>
            )}

            <div className="delivery-meter">
              <Truck size={18} />
              <div>
                <b>
                  {freeDelivery ? 'YOU’VE UNLOCKED FREE DELIVERY' : 'YOU’RE CLOSE TO FREE DELIVERY'}
                </b>
                <span>
                  {freeDelivery
                    ? 'Good things travel free.'
                    : `Add ${money(1000 - afterCoupon)} more for free delivery.`}
                </span>
              </div>
            </div>

            {applied && coupon && (
              <div className="applied-coupon">
                <div>
                  <Tag size={16} />
                  <span>
                    <b>{applied} APPLIED</b>
                    <small>
                      {coupon.title} · You saved {money(couponValue)}
                    </small>
                  </span>
                </div>
                <button onClick={onRemoveCoupon}>REMOVE</button>
              </div>
            )}

            <button className="coupon-link" onClick={() => go('coupons')}>
              <Tag size={17} />{' '}
              {applied ? `COUPON ${applied} APPLIED` : 'HAVE A CODE? FIND YOUR OFFER'}{' '}
              <ArrowRight size={16} />
            </button>
          </div>

          <aside className="bag-summary">
            {summary}
            <button className="dark-btn full" onClick={() => go('checkout')}>
              CONTINUE TO CHECKOUT <ArrowRight size={17} />
            </button>
            <div className="secure-note">
              <ShieldCheck size={15} /> MOCK CHECKOUT · YOUR DETAILS STAY LOCAL
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
