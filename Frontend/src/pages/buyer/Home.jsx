import { Link } from 'react-router-dom';
import { useStore } from '../../Context/useStore';
import { CATEGORIES } from '../../Data/sampleData';
import { categoryImages } from '../../Data/products';
import ProductCard from '../../components/ProductCard';

const ICONS = {
  'Tailoring and Fashion Supplies': 'fa-scissors',
  'Home Decor': 'fa-couch',
  'Light Clinical Equipment': 'fa-stethoscope',
  Cosmetics: 'fa-spa',
};

export default function Home() {
  const { products } = useStore();
  const featured = CATEGORIES.flatMap((category) =>
    products.filter((p) => p.available && p.stock > 0 && p.category === category).slice(0, 3)
  );

  return (
    <div>
      <section className="hero">
        <h2>Shop from verified vendors across Nigeria</h2>
        <p>Tailoring supplies, home decor, light clinical equipment and cosmetics.</p>
        <Link className="btn primary hero-cta" to="/shop/results">Start shopping</Link>
      </section>

      <div className="trust-row">
        <div className="trust-item"><i className="fa-solid fa-shield-halved"></i>Verified vendors only</div>
        <div className="trust-item"><i className="fa-solid fa-lock"></i>Secure ordering</div>
        <div className="trust-item"><i className="fa-solid fa-truck-fast"></i>Delivery across states</div>
      </div>

      <section>
        <h3>Shop by category</h3>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <Link key={c} className="category-tile" to={`/shop/results?category=${encodeURIComponent(c)}`}>
              <img src={categoryImages[c]} alt="" />
              <span className="category-name">
                <i className={`fa-solid ${ICONS[c]}`}></i>
                {c}
              </span>
            </Link>
          ))}
        </div>

        <h3>Featured products</h3>
        <div className="product-grid">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}