import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { money } from '../data/products';
import type { Coupon, Screen } from '../App';

type Props = {
  /** Only non-expired coupons are passed in */
  coupons: Coupon[];
  subtotal: number;
  applied: string | null;
  bestCoupon?: string;
  /** Returns an error message, or null on success */
  onApply: (code: string) => string | null;
  go: (s: Screen) => void;
};

export default function CouponsScreen({
  coupons,
  subtotal,
  applied,
  bestCoupon,
  onApply,
  go,
}: Props) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const available = coupons.filter((c) => subtotal >= c.min);
  const locked = coupons.filter((c) => subtotal < c.min);

  const submit = (code: string) => {
    const err = onApply(code);
    setError(err ?? '');
    if (!err) setInput('');
  };

  return (
    <main className="page-wrap">
      <div className="breadcrumb">
        <button onClick={() => go('bag')}>YOUR BAG</button>
        <ChevronRight size={13} /> OFFERS
      </div>

      <div className="page-heading">
        <div>
          <div className="eyebrow">A BETTER DEAL / ALWAYS</div>
          <h1>
            GOOD <em>OFFERS.</em>
          </h1>
          <p className="heading-sub">One code per order. Pick the one that works hardest.</p>
        </div>
        <div className="offer-sticker">
          THE
          <br />
          GOOD
          <br />
          STUFF <span>✳</span>
        </div>
      </div>

      <div className="coupon-entry">
        <div>
          <div className="eyebrow">GOT A CODE?</div>
          <h3>
            MAKE IT <em>COUNT.</em>
          </h3>
        </div>
        <div className="code-input">
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value.toUpperCase());
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit(input)}
            placeholder="ENTER YOUR CODE"
            aria-label="Coupon code"
          />
          <button onClick={() => submit(input)}>
            APPLY <ArrowRight size={15} />
          </button>
        </div>
        {error && <p className="form-error">{error}</p>}
      </div>

      <div className="coupon-columns">
        <section>
          <div className="coupon-section-head">
            <h2>
              AVAILABLE <em>FOR YOU.</em>
            </h2>
            <span>{available.length} OFFERS</span>
          </div>
          {available.map((c) => (
            <CouponTile
              key={c.code}
              c={c}
              best={c.code === bestCoupon}
              applied={applied === c.code}
              onApply={() => submit(c.code)}
            />
          ))}
        </section>
        <section>
          <div className="coupon-section-head">
            <h2>
              ALMOST <em>THERE.</em>
            </h2>
            <span>UNLOCK MORE</span>
          </div>
          {locked.map((c) => (
            <CouponTile
              key={c.code}
              c={c}
              best={false}
              applied={false}
              locked
              onApply={() => setError(`Add ${money(c.min - subtotal)} more to unlock ${c.code}.`)}
            />
          ))}
        </section>
      </div>

      <div className="coupon-footnote">
        <ShieldCheck size={16} /> Offers are applied to eligible product subtotal. One coupon per
        order. Expiry dates shown on each offer.
      </div>
      <button className="dark-btn" onClick={() => go('bag')}>
        <ArrowLeft size={16} /> BACK TO YOUR BAG
      </button>
    </main>
  );
}

type TileProps = {
  c: Coupon;
  best: boolean;
  applied: boolean;
  onApply: () => void;
  locked?: boolean;
};

function CouponTile({ c, best, applied, onApply, locked = false }: TileProps) {
  return (
    <article className={'coupon-tile ' + (locked ? 'locked' : '') + (applied ? ' applied' : '')}>
      <div className="coupon-value">
        <b>{c.kind === 'flat' ? `₹${c.value}` : `${c.value}%`}</b>
        <small>OFF</small>
      </div>
      <div className="coupon-info">
        {best && !locked && <span className="best-label">✳ BEST OFFER</span>}
        <h3>{c.title}</h3>
        <p>{c.description}</p>
        <small>
          MIN. ORDER {money(c.min)} · EXPIRES {c.expiry.toUpperCase()}
        </small>
        {c.cap && <small> · UP TO {money(c.cap)}</small>}
      </div>
      <button onClick={onApply} disabled={applied}>
        {locked ? `ADD ${money(c.min)} MORE` : applied ? 'APPLIED' : 'APPLY'}{' '}
        {applied ? <Check size={15} /> : <ArrowUpRight size={15} />}
      </button>
    </article>
  );
}
