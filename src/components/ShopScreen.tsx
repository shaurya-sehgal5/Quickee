import { useState } from 'react';
import { ArrowUpRight, Heart, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { products, money, discount, type Product } from '../data/products';

type Props = {
  loading: boolean;
  category: string;
  setCategory: (c: string) => void;
  query: string;
  setQuery: (q: string) => void;
  wishlist: string[];
  onToggleWish: (id: string) => void;
  onAdd: (p: Product, variant: string) => void;
};

const CATEGORIES = ['All', 'Sneakers', 'Clothing', 'Accessories'];

export default function ShopScreen({
  loading,
  category,
  setCategory,
  query,
  setQuery,
  wishlist,
  onToggleWish,
  onAdd,
}: Props) {
  const [sort, setSort] = useState('featured');
  const [selected, setSelected] = useState<Record<string, string>>({});

  const visible = products
    .filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'low'
        ? a.price - b.price
        : sort === 'high'
          ? b.price - a.price
          : sort === 'discount'
            ? discount(b) - discount(a)
            : 0,
    );

  const variantOf = (p: Product) => selected[p.id] || p.variants[0];

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="dot" /> DROP 001 / THE EVERYDAY UNIFORM
          </div>
          <h1>
            BUILT
            <br />
            <em>DIFFERENT.</em>
          </h1>
          <p>
            Premium streetwear for the bold.
            <br />
            No noise. Just the good stuff.
          </p>
          <button
            className="lime-btn"
            onClick={() =>
              document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            SHOP THE DROP <ArrowUpRight size={17} />
          </button>
          <div className="hero-index">
            01 — 04 <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </div>
        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=1800&q=90&fit=crop"
            alt="SØLID editorial sneaker campaign"
            fetchPriority="high"
          />
          <div className="image-stamp">
            SØLID
            <br />
            LAB®
            <br />
            <small>EST. 2026</small>
          </div>
          <div className="hero-caption">CONCRETE 01 / BUILT FOR EVERY DAY</div>
        </div>
      </section>

      <section className="ticker">
        <div>
          LESS ORDINARY <b>✳</b> MORE YOU <b>✳</b> BUILT DIFFERENT <b>✳</b> LESS ORDINARY <b>✳</b>{' '}
          MORE YOU <b>✳</b> BUILT DIFFERENT <b>✳</b>
        </div>
      </section>

      <section className="catalogue" id="catalogue">
        <div className="section-top">
          <div>
            <div className="eyebrow">THE ROTATION / 001</div>
            <h2>
              THE <em>DROP.</em>
            </h2>
          </div>
          <p>
            Pieces made to move with you.
            <br />
            Considered details. Everyday energy.
          </p>
        </div>

        <div className="filters">
          <div className="category-tabs">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={category === c ? 'selected' : ''}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="sorts">
            <SlidersHorizontal size={15} />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="discount">Biggest discount</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="product-grid">
            {products.slice(0, 8).map((p) => (
              <div className="skeleton-card" key={p.id}>
                <div className="skeleton-image" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="empty-search">
            <Search size={30} />
            <h3>No pieces found.</h3>
            <p>Try another search or category.</p>
            <button
              className="dark-btn"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
            >
              CLEAR FILTERS
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {visible.map((p) => {
              const liked = wishlist.includes(p.id);
              return (
                <article className="product-card" key={p.id}>
                  <div className="product-image">
                    <img src={p.image} alt={p.name} loading="lazy" decoding="async" />
                    {p.tag && <span className="product-tag">{p.tag}</span>}
                    <button
                      className={'heart ' + (liked ? 'liked' : '')}
                      onClick={() => onToggleWish(p.id)}
                      aria-label="Save to wishlist"
                    >
                      <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      className="quick-add"
                      onClick={() => {
                        setSelected((s) => ({ ...s, [p.id]: variantOf(p) }));
                        document
                          .getElementById(`variant-${p.id}`)
                          ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                      }}
                    >
                      QUICK ADD <Plus size={14} />
                    </button>
                  </div>
                  <div className="product-meta">
                    <span>{p.brand}</span>
                    <span>{p.category.toUpperCase()}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <div className="product-price">
                    <b>{money(p.price)}</b>
                    <del>{money(p.mrp)}</del>
                    <span>{discount(p)}% OFF</span>
                  </div>
                  <div className="variant-line" id={`variant-${p.id}`}>
                    <select
                      value={variantOf(p)}
                      onChange={(e) => setSelected((s) => ({ ...s, [p.id]: e.target.value }))}
                      aria-label={`Choose variant for ${p.name}`}
                    >
                      {p.variants.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                    <button onClick={() => onAdd(p, variantOf(p))}>
                      ADD TO BAG <ArrowUpRight size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="catalogue-bottom">
          <span>12 PIECES / DROP 001</span>
          <span>DESIGNED TO BE WORN ON REPEAT ↗</span>
        </div>
      </section>

      <section className="manifesto">
        <div className="manifesto-number">SØLID® / 001</div>
        <h2>
          GOOD DESIGN.
          <br />
          <em>NO BIG SPEECH.</em>
        </h2>
        <p>
          We make the pieces you reach for without thinking.
          <br />
          Built to last. Made to live in.
        </p>
        <span>INDEPENDENT STREET CULTURE — EST. 2026</span>
      </section>
    </main>
  );
}
