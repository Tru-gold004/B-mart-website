import { Link } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import { useStore } from '../Context/useStore';

const naira = (n) => `₦${n.toLocaleString()}`;

export default function ProductCard({ product }) {
  const { getShop } = useAuth();
  const { averageRating } = useStore();
  const shop = getShop(product.sellerId);
  const rating = averageRating(product.id);

  return (
    <Link to={`/shop/product/${product.id}`} className="product-card">
      {product.image ? (
        <img className="product-img" src={product.image} alt={product.name} />
      ) : (
        <div className="img-placeholder">{product.name.charAt(0)}</div>
      )}
      <h4>{product.name}</h4>
      <p className="price">{naira(product.price)}</p>
      <p className="muted">{shop ? shop.shopName : 'Seller'}</p>
      <div className="card-foot">
        {shop?.verified && <span className="tag completed">Verified</span>}
        {rating > 0 && (
          <span className="muted">
            <i className="fa-solid fa-star rating-star" aria-hidden="true"></i> {rating.toFixed(1)}
          </span>
        )}
        {product.stock === 0 && <span className="tag new">Out of stock</span>}
      </div>
    </Link>
  );
}