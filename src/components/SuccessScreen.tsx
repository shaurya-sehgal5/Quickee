import { ArrowRight, ArrowUpRight, Check, Truck } from 'lucide-react';
import { products, money } from '../data/products';
import type { Order } from '../App';

type Props = {
  order: Order;
  onFinish: () => void;
};

const DAY = 86_400_000;

export default function SuccessScreen({ order, onFinish }: Props) {
  const from = new Date(Date.now() + 5 * DAY).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
  const to = new Date(Date.now() + 7 * DAY).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <main className="success-page">
      <div className="success-left">
        <img
          src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=1800&q=90&fit=crop"
          alt="SØLID sneaker campaign"
          loading="lazy"
        />
        <div className="success-photo-label">SØLID / GOOD THINGS ARE ON THE WAY</div>
      </div>

      <div className="success-content">
        <div className="success-confetti">✳</div>
        <div className="success-check">
          <Check size={35} />
        </div>
        <div className="eyebrow">THAT’S A WRAP / ORDER RECEIVED</div>
        <h1>
          YOU’RE
          <br />
          <em>ALL SET.</em>
        </h1>
        <p className="success-lead">Your next favourite pieces are officially on their way.</p>

        <div className="order-meta">
          <div>
            <small>ORDER ID</small>
            <b>#{order.id}</b>
          </div>
          <div>
            <small>AMOUNT PAID</small>
            <b>{money(order.amount)}</b>
          </div>
          <div>
            <small>PAYMENT</small>
            <b>{order.method}</b>
          </div>
          <div>
            <small>PLACED ON</small>
            <b>{order.date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</b>
          </div>
        </div>

        <div className="delivery-estimate">
          <Truck />
          <div>
            <b>ESTIMATED DELIVERY</b>
            <span>
              {from} – {to}
            </span>
          </div>
          <span className="green-pill">ON TRACK</span>
        </div>

        <div className="success-items">
          <b>IN YOUR ORDER ({order.items.length})</b>
          {order.items.map((l) => {
            const product = products.find((p) => p.id === l.productId);
            return (
              <div key={l.productId + l.variant}>
                <span>
                  {product?.name} · {l.variant} × {l.qty}
                </span>
                <b>{money((product?.price ?? 0) * l.qty)}</b>
              </div>
            );
          })}
        </div>

        <button className="dark-btn full" onClick={onFinish}>
          CONTINUE SHOPPING <ArrowRight size={17} />
        </button>
        <button className="receipt-link" onClick={() => window.print()}>
          DOWNLOAD / PRINT RECEIPT <ArrowUpRight size={15} />
        </button>
      </div>
    </main>
  );
}
