import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';
import { CATEGORIES, STATES } from '../../Data/sampleData';
import ProductCard from '../../components/ProductCard';

export default function Results() {
  const [params, setParams] = useSearchParams();
  const { products, averageRating } = useStore();
  const { getShop } = useAuth();

  const q = (params.get('q') || '').toLowerCase();
  const category = params.get('category') || '';
  const [state, setState] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState(0);

  const results = products.filter((p) => {
    const shop = getShop(p.sellerId);
    if (!p.available) return false;
    if (q && !p.name.toLowerCase().includes(q)) return false;
    if (category && p.category !== category) return false;
    if (state && shop?.state !== state) return false;
    if (maxPrice && p.price > Number(maxPrice)) return false;
    if (minRating && averageRating(p.id) < minRating) return false;
    return true;
  });

  const setCategory = (value) => {
    const next = new URLSearchParams(params);
    value ? next.set('category', value) : next.delete('category');
    setParams(next);
  };

  return (
    <div>
      <h2>Results ({results.length})</h2>
      <div className="filters">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">All states</option>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input
          type="number" min="0" placeholder="Max price (₦)"
          value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
        />
        <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
          <option value={0}>Any rating</option>
          <option value={3}>3 stars and up</option>
          <option value={4}>4 stars and up</option>
        </select>
      </div>

      {results.length === 0 ? (
        <p className="muted">No products match your search.</p>
      ) : (
        <div className="product-grid">
          {results.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}