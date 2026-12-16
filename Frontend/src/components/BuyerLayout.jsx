import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';
import { useStore } from '../Context/useStore';

export default function BuyerLayout() {
  const { currentUser, logout } = useAuth();
  const { cartCount } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const search = (e) => {
    e.preventDefault();
    navigate(`/shop/results?q=${encodeURIComponent(query)}`);
  };

  const isBuyer = currentUser?.role === 'buyer';

  return (
    <div className="buyer-app">
      <header className="topbar">
        <div className="brand-nav">
          <button type="button" className="nav-icon" aria-label="Go back" title="Go back" onClick={() => navigate(-1)}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
          <Link to="/shop" className="nav-icon" aria-label="Buyer home" title="Buyer home">
            <i className="fa-solid fa-house" aria-hidden="true"></i>
          </Link>
          <Link to="/shop" className="logo">B MART</Link>
        </div>
        <form onSubmit={search} className="search">
          <input
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn primary"><i className="fa-solid fa-magnifying-glass"></i>Search</button>
        </form>
        <nav className="top-links">
          {isBuyer ? (
            <>
              <NavLink to="/shop/orders"><i className="fa-solid fa-receipt"></i>My Orders</NavLink>
              <NavLink to="/shop/profile"><i className="fa-solid fa-user"></i>Profile</NavLink>
              <NavLink to="/shop/cart"><i className="fa-solid fa-cart-shopping"></i>Cart ({cartCount})</NavLink>
              <button className="btn" onClick={() => { logout(); navigate('/shop'); }}>
                <i className="fa-solid fa-right-from-bracket"></i>Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"><i className="fa-solid fa-right-to-bracket"></i>Login</Link>
              <Link to="/signup"><i className="fa-solid fa-user-plus"></i>Sign up</Link>
            </>
          )}
        </nav>
      </header>
      <main className="buyer-content">
        <Outlet />
      </main>
      <footer className="footer">B Mart. Verified vendors, trusted deliveries.</footer>
    </div>
  );
}