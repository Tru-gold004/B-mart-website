import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';

export default function SellerLayout() {
  const { currentUser, getShop, logout } = useAuth();
  const navigate = useNavigate();
  const shop = getShop(currentUser.id);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="nav-shortcuts">
          <button type="button" className="nav-icon" aria-label="Go back" title="Go back" onClick={() => navigate(-1)}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
          <NavLink to="/seller" className="nav-icon" aria-label="Seller home" title="Seller home">
            <i className="fa-solid fa-house" aria-hidden="true"></i>
          </NavLink>
        </div>
        <h1 className="logo">B MART</h1>
        <p className="muted small">{shop?.shopName}</p>
        {shop && (
          <span className={`tag ${shop.verified ? 'completed' : 'new'}`}>
            {shop.verified ? 'Verified' : 'Pending verification'}
          </span>
        )}
        <nav>
          <NavLink to="/seller" end><i className="fa-solid fa-chart-line"></i>Dashboard</NavLink>
          <NavLink to="/seller/shop"><i className="fa-solid fa-store"></i>My Shop</NavLink>
          <NavLink to="/seller/products"><i className="fa-solid fa-box-open"></i>Products</NavLink>
          <NavLink to="/seller/orders"><i className="fa-solid fa-receipt"></i>Orders</NavLink>
          <NavLink to="/seller/sales"><i className="fa-solid fa-chart-simple"></i>Sales Report</NavLink>
        </nav>
        <button className="btn wide" onClick={() => { logout(); navigate('/login'); }}>
          <i className="fa-solid fa-right-from-bracket"></i>Logout
        </button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}