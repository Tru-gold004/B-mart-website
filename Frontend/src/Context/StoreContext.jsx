import { useCallback, useEffect, useState } from 'react';
import { imageForProduct } from '../Data/products';
import { initialOrders, initialProducts, initialReviews } from '../Data/sampleData';
import { apiRequest, getToken, resolveMediaUrl } from '../services/api';
import { StoreContext } from './contexts';
import { useAuth } from './useAuth';

function normalizeProduct(product) {
  return {
    ...product,
    image: resolveMediaUrl(product.image) || imageForProduct(product.id),
  };
}

function toProductFormData(product) {
  const formData = new FormData();
  formData.append('name', product.name);
  formData.append('category', product.category);
  formData.append('description', product.description || '');
  formData.append('price', String(product.price));
  formData.append('stock', String(product.stock));
  formData.append('available', String(Boolean(product.available)));
  if (product.imageFile instanceof File) {
    formData.append('image', product.imageFile);
  }
  if (product.removeImage) {
    formData.append('removeImage', 'true');
  }
  return formData;
}

export function StoreProvider({ children }) {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState(initialOrders);
  const [reviews, setReviews] = useState(initialReviews);
  const [cart, setCart] = useState([]);

  const refreshCatalog = useCallback(async () => {
    try {
      const [productsData, reviewsData] = await Promise.all([
        apiRequest('/api/products'),
        apiRequest('/api/reviews'),
      ]);
      if (Array.isArray(productsData.products)) {
        setProducts(productsData.products.map(normalizeProduct));
      }
      if (Array.isArray(reviewsData.reviews)) {
        setReviews(reviewsData.reviews);
      }
    } catch {
      // Keep fallback data if backend is unreachable
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest('/api/products'),
      apiRequest('/api/reviews'),
    ])
      .then(([productsData, reviewsData]) => {
        if (!active) return;
        if (Array.isArray(productsData.products)) {
          setProducts(productsData.products.map(normalizeProduct));
        }
        if (Array.isArray(reviewsData.reviews)) {
          setReviews(reviewsData.reviews);
        }
      })
      .catch(() => {
        // Keep fallback data if backend is unreachable
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!currentUser || !getToken()) {
      return () => {
        active = false;
      };
    }

    apiRequest('/api/orders')
      .then((data) => {
        if (active && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      })
      .catch(() => {});

    if (currentUser.role === 'buyer') {
      apiRequest('/api/cart')
        .then((data) => {
          if (active && Array.isArray(data.items)) {
            setCart(data.items);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [currentUser]);

  const addProduct = async (product) => {
    const body = product.imageFile instanceof File ? toProductFormData(product) : JSON.stringify(product);
    const data = await apiRequest('/api/products', { method: 'POST', body });
    const created = normalizeProduct(data.product);
    setProducts((prev) => [...prev, created]);
    return created;
  };

  const updateProduct = async (id, changes) => {
    const hasFileOrFull = changes.imageFile instanceof File || changes.removeImage;
    const body = hasFileOrFull ? toProductFormData(changes) : JSON.stringify(changes);
    const data = await apiRequest(`/api/products/${id}`, { method: 'PUT', body });
    const updated = normalizeProduct(data.product);
    setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const deleteProduct = async (id) => {
    await apiRequest(`/api/products/${id}`, { method: 'DELETE' });
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const updateOrderStatus = async (orderId, status) => {
    const data = await apiRequest(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    return data.order;
  };

  const addToCart = async (productId, qty = 1) => {
    const data = await apiRequest('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, qty }),
    });
    setCart(data.items);
  };

  const setCartQty = async (productId, qty) => {
    const data = await apiRequest(`/api/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ qty }),
    });
    setCart(data.items);
  };

  const removeFromCart = async (productId) => {
    const data = await apiRequest(`/api/cart/${productId}`, {
      method: 'DELETE',
    });
    setCart(data.items);
  };

  const cartDetails = (currentUser?.role === 'buyer' ? cart : [])
    .map((i) => ({ ...i, product: products.find((p) => p.id === i.productId) }))
    .filter((i) => i.product);

  const cartTotal = cartDetails.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const cartCount = (currentUser?.role === 'buyer' ? cart : []).reduce((sum, i) => sum + i.qty, 0);

  const placeOrder = async (address, paymentMethod) => {
    try {
      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ address, paymentMethod }),
      });
      setOrders((prev) => [...data.orders, ...prev]);
      setCart([]);
      await refreshCatalog();
      return { ok: true, orders: data.orders };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const addReview = async (productId, rating, comment) => {
    const data = await apiRequest('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({ productId, rating: Number(rating), comment }),
    });
    setReviews((prev) => [data.review, ...prev]);
    return data.review;
  };

  const getReviews = (productId) => reviews.filter((r) => r.productId === productId);

  const averageRating = (productId) => {
    const list = getReviews(productId);
    if (list.length === 0) return 0;
    return list.reduce((s, r) => s + r.rating, 0) / list.length;
  };

  const orderTotal = (order) => order.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        orders: currentUser ? orders : [],
        reviews,
        cart: currentUser?.role === 'buyer' ? cart : [],
        cartDetails,
        cartTotal,
        cartCount,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        addToCart,
        setCartQty,
        removeFromCart,
        placeOrder,
        addReview,
        getReviews,
        averageRating,
        orderTotal,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
