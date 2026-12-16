import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';

const naira = (n) => `₦${n.toLocaleString()}`;

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, getShop, getUser } = useAuth();
  const { products, orders, addToCart, getReviews, averageRating, addReview } = useStore();

  const product = products.find((p) => p.id === Number(id));
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [added, setAdded] = useState(false);
  const [actionError, setActionError] = useState('');

  if (!product) return <p>Product not found. <Link to="/shop">Back to shop</Link></p>;

  const shop = getShop(product.sellerId);
  const reviews = getReviews(product.id);
  const avg = averageRating(product.id);
  const isBuyer = currentUser?.role === 'buyer';

  const canReview = isBuyer && orders.some(
    (o) => o.buyerId === currentUser.id && o.status === 'Completed' &&
           o.items.some((i) => i.productId === product.id)
  );

  const handleAdd = async () => {
    if (!isBuyer) return navigate('/login');
    setActionError('');
    setAdded(false);
    try {
      await addToCart(product.id, qty);
      setAdded(true);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setActionError('');
    try {
      await addReview(product.id, rating, comment);
      setComment('');
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <div className="details">
      <div className="details-main">
        {product.image ? (
          <img className="product-img big" src={product.image} alt={product.name} />
        ) : (
          <div className="img-placeholder big">{product.name.charAt(0)}</div>
        )}
        <div>
          <h2>{product.name}</h2>
          <p className="price big">{naira(product.price)}</p>
          <p>{product.description}</p>
          <p className="muted">Category: {product.category}</p>
          <p>
            Sold by <strong>{shop?.shopName}</strong>{' '}
            {shop?.verified && <span className="tag completed">Verified vendor</span>}
          </p>
          <p className="muted">{shop?.state}</p>
          <p>
            {avg > 0 ? (
              <>
                <i className="fa-solid fa-star rating-star" aria-hidden="true"></i> {avg.toFixed(1)} ({reviews.length} reviews)
              </>
            ) : 'No reviews yet'}
          </p>

          {product.stock > 0 && product.available ? (
            <div className="row left">
              <input
                type="number" min="1" max={product.stock} value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
                className="qty"
              />
              <button className="btn primary" onClick={handleAdd}>Add to Cart</button>
            </div>
          ) : (
            <p className="tag new">Currently unavailable</p>
          )}
          {actionError && <p className="error">{actionError}</p>}
          {added && <p className="success">Added to cart. <Link to="/shop/cart">View cart</Link></p>}
        </div>
      </div>

      <h3>Reviews</h3>
      {reviews.length === 0 && <p className="muted">Be the first to review this product after your order is completed.</p>}
      {reviews.map((r) => (
        <div key={r.id} className="review">
          <strong>{r.buyerName || getUser(r.buyerId)?.name || 'Buyer'}</strong>{' '}
          <i className="fa-solid fa-star rating-star" aria-hidden="true"></i> {r.rating}
          <p>{r.comment}</p>
        </div>
      ))}

      {canReview && (
        <form className="form" onSubmit={submitReview}>
          <h4>Write a review</h4>
          <label>Rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
            </select>
          </label>
          <label>Comment
            <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
          <button className="btn primary">Submit review</button>
        </form>
      )}
    </div>
  );
}
