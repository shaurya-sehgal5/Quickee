import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { money } from '../data/products';
import type { DetailedLine, Order, Screen } from '../App';

type Props = {
  lines: DetailedLine[];
  count: number;
  total: number;
  summary: ReactNode;
  notify: (message: string) => void;
  onPlaced: (order: Omit<Order, 'items'>) => void;
  go: (s: Screen) => void;
};

const UPI_APPS = ['G Pay', 'PhonePe', 'Paytm'];
const BANKS = [
  'HDFC Bank',
  'State Bank of India',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'IndusInd Bank',
];
const PAYMENT_METHODS = [
  { name: 'UPI', desc: 'Google Pay, PhonePe, Paytm', icon: <Wallet /> },
  { name: 'Card', desc: 'Visa, Mastercard, RuPay', icon: <CreditCard /> },
  { name: 'Net banking', desc: 'All major Indian banks', icon: <Landmark /> },
  { name: 'Cash on Delivery', desc: 'Available for orders under ₹5,000', icon: <PackageCheck /> },
];

/** Valid when MM/YY is well-formed and not before the current month (cards run to month end). */
const isFutureExpiry = (value: string) => {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(value);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;
  return year > curYear || (year === curYear && month >= curMonth);
};

const cardNetwork = (digits: string) => {
  if (digits.startsWith('4')) return 'Detected: Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Detected: Mastercard';
  if (/^(60|65|81|82)/.test(digits)) return 'Detected: RuPay';
  return 'Card network will be detected as you type.';
};

export default function CheckoutScreen({
  lines,
  count,
  total,
  summary,
  notify,
  onPlaced,
  go,
}: Props) {
  const [payment, setPayment] = useState('UPI');
  const [upi, setUpi] = useState('');
  const [upiApp, setUpiApp] = useState<string | null>(null);
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('HDFC Bank');
  const [address, setAddress] = useState('123, Rajpur Road, Dehradun, Uttarakhand - 248001');
  const [editingAddress, setEditingAddress] = useState(false);
  const [processing, setProcessing] = useState(false);

  const validUpiId = /^[\w.\-_]{2,}@[\w]{2,}$/.test(upi);
  const cardDigits = card.number.replace(/\s/g, '');
  const expiryComplete = card.expiry.length === 5;
  const validExpiry = isFutureExpiry(card.expiry);
  const validCard =
    cardDigits.length === 16 &&
    validExpiry &&
    /^\d{3,4}$/.test(card.cvv) &&
    card.name.trim().length > 1;

  const validPayment =
    payment === 'UPI'
      ? upiApp !== null || validUpiId
      : payment === 'Card'
        ? validCard
        : payment === 'Net banking'
          ? !!bank
          : payment === 'Cash on Delivery'
            ? total < 5000
            : false;

  const methodLabel =
    payment === 'UPI'
      ? upiApp
        ? `UPI (${upiApp})`
        : `UPI (${upi})`
      : payment === 'Card'
        ? 'Card ending ' + card.number.slice(-4)
        : payment === 'Net banking'
          ? bank
          : 'Cash on Delivery';

  const pay = () => {
    if (!validPayment || processing) return;
    setProcessing(true);
    window.setTimeout(() => {
      if (payment === 'UPI' && !upiApp && upi.toLowerCase() === 'fail@upi') {
        setProcessing(false);
        notify('Payment failed. Please check your UPI ID and retry.');
        return;
      }
      setProcessing(false);
      onPlaced({
        id: 'SOLID' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        amount: total,
        method: methodLabel,
        date: new Date(),
        address,
      });
    }, 1300);
  };

  return (
    <main className="page-wrap">
      <div className="breadcrumb">
        <button onClick={() => go('bag')}>YOUR BAG</button>
        <ChevronRight size={13} /> CHECKOUT
      </div>

      <div className="page-heading">
        <div>
          <div className="eyebrow">ALMOST YOURS / SECURE CHECKOUT</div>
          <h1>
            THE <em>FINAL STEP.</em>
          </h1>
        </div>
        <div className="checkout-lock">
          <ShieldCheck /> MOCK PAYMENT / SECURE FLOW
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {/* 01 — Address */}
          <section className="checkout-block">
            <div className="block-heading">
              <span>01</span>
              <div>
                <h2>DELIVERY ADDRESS</h2>
                <p>Where should we send the good stuff?</p>
              </div>
              <button onClick={() => setEditingAddress(!editingAddress)}>
                {editingAddress ? 'CANCEL' : 'CHANGE / ADD NEW'} <ArrowUpRight size={14} />
              </button>
            </div>
            {editingAddress ? (
              <div className="address-edit">
                <label htmlFor="delivery-address" className="sr-only">
                  Delivery address
                </label>
                <textarea
                  id="delivery-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <button
                  className="lime-btn"
                  onClick={() => {
                    setEditingAddress(false);
                    notify('Delivery address updated');
                  }}
                >
                  SAVE ADDRESS <Check size={15} />
                </button>
              </div>
            ) : (
              <div className="address-card">
                <MapPin />
                <div>
                  <b>HOME / DEFAULT</b>
                  <p>{address}</p>
                  <small>Delivery estimate: 4–6 business days</small>
                </div>
                <span className="selected-check">
                  <Check size={14} />
                </span>
              </div>
            )}
          </section>

          {/* 02 — Payment */}
          <section className="checkout-block">
            <div className="block-heading">
              <span>02</span>
              <div>
                <h2>PAYMENT METHOD</h2>
                <p>Choose how you want to pay. This is a safe mock checkout.</p>
              </div>
            </div>

            <div className="payment-options" role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((x) => (
                <button
                  key={x.name}
                  role="radio"
                  aria-checked={payment === x.name}
                  className={'payment-option ' + (payment === x.name ? 'chosen' : '')}
                  onClick={() => setPayment(x.name)}
                >
                  <span className="payment-radio">{payment === x.name && <i />}</span>
                  <span className="payment-icon">{x.icon}</span>
                  <span className="payment-copy">
                    <b>{x.name}</b>
                    <small>{x.desc}</small>
                  </span>
                  {x.name === 'Cash on Delivery' && total >= 5000 && (
                    <small className="unavailable">UNAVAILABLE</small>
                  )}
                  {payment === x.name && <Check className="payment-check" size={17} />}
                </button>
              ))}
            </div>

            {payment === 'UPI' && (
              <div className="payment-form">
                <span className="field-label" id="upi-apps-label">
                  PAY WITH AN APP
                </span>
                <div className="upi-brands" role="group" aria-labelledby="upi-apps-label">
                  {UPI_APPS.map((app) => (
                    <button
                      key={app}
                      type="button"
                      className={'upi-app ' + (upiApp === app ? 'chosen' : '')}
                      aria-pressed={upiApp === app}
                      onClick={() => {
                        setUpiApp(upiApp === app ? null : app);
                        setUpi('');
                      }}
                    >
                      {app}
                      {upiApp === app && <Check size={14} />}
                    </button>
                  ))}
                </div>

                <div className="or-divider">OR ENTER UPI ID</div>

                <label htmlFor="upi-id">UPI ID</label>
                <input
                  id="upi-id"
                  value={upi}
                  onChange={(e) => {
                    setUpi(e.target.value);
                    setUpiApp(null);
                  }}
                  placeholder="yourname@okaxis"
                  autoComplete="off"
                  aria-describedby="upi-help"
                  aria-invalid={!!upi && !validUpiId}
                />
                <small id="upi-help" className={upi && !validUpiId ? 'form-error' : 'helper'}>
                  {upi && !validUpiId
                    ? 'Enter a valid UPI ID, e.g. name@bank'
                    : upiApp
                      ? `${upiApp} selected. You’ll confirm the mock request in the app.`
                      : 'Try fail@upi to preview the mock payment failure and retry flow.'}
                </small>
              </div>
            )}

            {payment === 'Card' && (
              <div className="payment-form card-form">
                <label htmlFor="card-name">NAME ON CARD</label>
                <input
                  id="card-name"
                  autoComplete="cc-name"
                  value={card.name}
                  onChange={(e) => setCard({ ...card, name: e.target.value })}
                  placeholder="Name as printed on card"
                />
                <label htmlFor="card-number">CARD NUMBER</label>
                <input
                  id="card-number"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  maxLength={19}
                  value={card.number}
                  onChange={(e) =>
                    setCard({
                      ...card,
                      number: e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 16)
                        .replace(/(.{4})/g, '$1 ')
                        .trim(),
                    })
                  }
                  placeholder="0000 0000 0000 0000"
                />
                <div className="card-split">
                  <div>
                    <label htmlFor="card-expiry">EXPIRY</label>
                    <input
                      id="card-expiry"
                      autoComplete="cc-exp"
                      maxLength={5}
                      value={card.expiry}
                      aria-invalid={expiryComplete && !validExpiry}
                      aria-describedby="card-expiry-error"
                      onChange={(e) => {
                        let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                        if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
                        setCard({ ...card, expiry: v });
                      }}
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label htmlFor="card-cvv">CVV</label>
                    <input
                      id="card-cvv"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      maxLength={4}
                      value={card.cvv}
                      onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })}
                      placeholder="•••"
                    />
                  </div>
                </div>
                <small id="card-expiry-error" className="form-error" aria-live="polite">
                  {expiryComplete && !validExpiry
                    ? 'This card has expired or the date is invalid.'
                    : ''}
                </small>
                <small className="helper">
                  {cardNetwork(cardDigits)} · Demo only. Use fictional card values.
                </small>
              </div>
            )}

            {payment === 'Net banking' && (
              <div className="payment-form">
                <label htmlFor="bank-select">SELECT YOUR BANK</label>
                <select id="bank-select" value={bank} onChange={(e) => setBank(e.target.value)}>
                  {BANKS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
                <small className="helper">
                  You’ll see a simulated bank confirmation after continuing.
                </small>
              </div>
            )}

            {payment === 'Cash on Delivery' && (
              <div className="cod-note">
                {total >= 5000
                  ? 'COD is available only for orders below ₹5,000. Choose another payment method.'
                  : 'Pay in cash when your order arrives. Please keep the exact amount ready.'}
              </div>
            )}
          </section>

          <div className="checkout-assurance">
            <ShieldCheck />
            <div>
              <b>YOUR CHECKOUT IS A DEMO</b>
              <p>
                No real payment gateway. No real card data is sent or stored. Everything runs
                locally in your browser.
              </p>
            </div>
          </div>
        </div>

        <aside className="checkout-side">
          <div className="order-summary">
            <div className="summary-title">
              <h3>ORDER SUMMARY</h3>
              <span>{count} ITEMS</span>
            </div>
            {lines.map(({ product: p, qty: q, variant: v }) => (
              <div className="mini-line" key={p.id + v}>
                <img src={p.image} alt="" loading="lazy" decoding="async" />
                <div>
                  <b>{p.name}</b>
                  <small>
                    {v} · Qty {q}
                  </small>
                </div>
                <strong>{money(p.price * q)}</strong>
              </div>
            ))}
            {summary}
            <button
              className="dark-btn full pay-btn"
              disabled={!validPayment || processing || !lines.length}
              onClick={pay}
            >
              {processing ? (
                <>
                  <RefreshCw className="spin" size={16} /> PROCESSING…
                </>
              ) : (
                <>
                  PAY {money(total)} <ArrowRight size={17} />
                </>
              )}
            </button>
            <p className="pay-hint">
              {!validPayment
                ? 'Complete the selected payment details to continue.'
                : 'By continuing, you agree to our mock checkout terms.'}
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
