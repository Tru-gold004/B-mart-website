import { catalogProducts } from './products';

export const CATEGORIES = [
  'Tailoring and Fashion Supplies',
  'Home Decor',
  'Light Clinical Equipment',
  'Cosmetics',
];

export const STATES = ['Lagos', 'Abuja', 'Rivers', 'Kano', 'Oyo', 'Enugu'];

export const initialUsers = [
  { id: 1, name: 'Ada Stores', email: 'seller@bmart.com', password: '123456', role: 'seller', phone: '08011111111', address: '', state: 'Lagos' },
  { id: 2, name: 'Tunde Craft', email: 'seller2@bmart.com', password: '123456', role: 'seller', phone: '08022222222', address: '', state: 'Abuja' },
  { id: 3, name: 'Amina Bello', email: 'buyer@bmart.com', password: '123456', role: 'buyer', phone: '08033333333', address: '12 Market Road, Ikeja', state: 'Lagos' },
];

export const initialShops = [
  { sellerId: 1, shopName: 'Ada Fabrics and Decor', description: 'Quality fabrics and home decor.', category: 'Tailoring and Fashion Supplies', state: 'Lagos', verified: true },
  { sellerId: 2, shopName: 'Tunde Clinical Supplies', description: 'Light clinical equipment for students.', category: 'Light Clinical Equipment', state: 'Abuja', verified: true },
];

export const initialProducts = catalogProducts;


export const initialOrders = [
  {
    id: 'ORD-001', buyerId: 3, sellerId: 1, date: '2026-11-02', status: 'Shipped',
    address: '12 Market Road, Ikeja', paid: true,
    items: [{ productId: 101, name: 'Ankara Wax Print Fabric - Design 1 (6 Yards)', qty: 2, unitPrice: 18500 }],
  },
  {
    id: 'ORD-002', buyerId: 3, sellerId: 1, date: '2026-11-10', status: 'Completed',
    address: '12 Market Road, Ikeja', paid: true,
    items: [{ productId: 135, name: 'Raw Shea Body Butter (250 g)', qty: 3, unitPrice: 3500 }],
  },
  {
    id: 'ORD-003', buyerId: 3, sellerId: 2, date: '2026-11-20', status: 'Pending',
    address: '12 Market Road, Ikeja', paid: true,
    items: [{ productId: 125, name: 'Cardiology Stethoscope (Teal)', qty: 1, unitPrice: 28000 }],
  },
];

export const initialReviews = [
  { id: 1, productId: 135, buyerId: 3, rating: 5, comment: 'Smooth and pure. Very happy.' },
];