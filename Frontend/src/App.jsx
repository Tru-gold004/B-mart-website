import './App.css';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import SellerLayout from './components/SellerLayout';
import BuyerLayout from './components/BuyerLayout';

import Login from './pages/Login';
import Signup from './pages/Signup';

import Dashboard from './pages/seller/Dashboard';
import ShopProfile from './pages/seller/ShopProfile';
import ProductList from './pages/seller/ProductList';
import ProductForm from './pages/seller/ProductForm';
import Orders from './pages/seller/Orders';
import SalesReport from './pages/seller/SalesReport';

import Home from './pages/buyer/Home';
import Results from './pages/buyer/Results';
import ProductDetails from './pages/buyer/ProductDetails';
import Cart from './pages/buyer/Cart';
import MyOrders from './pages/buyer/MyOrders';
import Profile from './pages/buyer/Profile';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/shop" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/seller"
        element={<ProtectedRoute role="seller"><SellerLayout /></ProtectedRoute>}
      >
        <Route index element={<Dashboard />} />
        <Route path="shop" element={<ShopProfile />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id/edit" element={<ProductForm />} />
        <Route path="orders" element={<Orders />} />
        <Route path="sales" element={<SalesReport />} />
      </Route>

      <Route path="/shop" element={<BuyerLayout />}>
        <Route index element={<Home />} />
        <Route path="results" element={<Results />} />
        <Route path="product/:id" element={<ProductDetails />} />
        <Route path="cart" element={<ProtectedRoute role="buyer"><Cart /></ProtectedRoute>} />
        <Route path="orders" element={<ProtectedRoute role="buyer"><MyOrders /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute role="buyer"><Profile /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/shop" replace />} />
    </Routes>
  );
}