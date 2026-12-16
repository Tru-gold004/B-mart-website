import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../../Context/useStore';
import { useAuth } from '../../Context/useAuth';
import { CATEGORIES } from '../../Data/sampleData';

const empty = {
  name: '', category: CATEGORIES[0], description: '', price: '', stock: '', available: true, image: null,
};

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, getShop } = useAuth();
  const { products, addProduct, updateProduct } = useStore();
  const shop = getShop(currentUser.id);

  const isEdit = Boolean(id);
  const existing = isEdit ? products.find((p) => p.id === Number(id) && p.sellerId === currentUser.id) : null;

  const [form, setForm] = useState(existing || {
    ...empty,
    category: shop?.category || empty.category,
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(existing?.image || null);
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (isEdit && !existing) {
    return (
      <section>
        <h2>Product not found</h2>
        <p className="muted">This product does not exist or does not belong to your shop.</p>
        <Link className="btn" to="/seller/products">Back to Products</Link>
      </section>
    );
  }

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const selectImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveImage(false);
    setError('');
  };

  const clearImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const numPrice = Number(form.price);
    const numStock = Number(form.stock);

    if (!form.name.trim() || form.price === '' || form.stock === '') {
      return setError('Name, price and stock are required.');
    }
    if (Number.isNaN(numPrice) || numPrice < 0 || Number.isNaN(numStock) || numStock < 0 || !Number.isInteger(numStock)) {
      return setError('Price must be 0 or higher, and stock must be a whole number.');
    }

    setError('');
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        description: form.description || '',
        price: numPrice,
        stock: numStock,
        available: Boolean(form.available),
        imageFile,
        removeImage,
      };
      if (existing) {
        await updateProduct(existing.id, payload);
      } else {
        await addProduct(payload);
      }
      navigate('/seller/products');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h2>{existing ? 'Edit Product' : 'Add Product'}</h2>
      <form className="form" onSubmit={submit}>
        <label>Name
          <input name="name" value={form.name} onChange={change} />
        </label>
        <label>Category
          <select name="category" value={form.category} onChange={change}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>Description
          <textarea name="description" rows="3" value={form.description} onChange={change} />
        </label>
        <label>Price (₦)
          <input name="price" type="number" min="0" value={form.price} onChange={change} />
        </label>
        <label>Stock
          <input name="stock" type="number" min="0" value={form.stock} onChange={change} />
        </label>
        <label>Product photo
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={selectImage} />
        </label>
        {previewUrl && (
          <div className="row left">
            <img className="product-img upload-preview" src={previewUrl} alt="Product photo preview" />
            <button type="button" className="btn danger" onClick={clearImage}>Remove photo</button>
          </div>
        )}
        <p className="muted small">Upload JPG, PNG, WEBP, or GIF images (max 5 MB). Uploaded images are stored on the server.</p>
        <label className="check">
          <input name="available" type="checkbox" checked={form.available} onChange={change} />
          Available for sale
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row left">
          <button type="button" className="btn" onClick={() => navigate('/seller/products')}>Cancel</button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </section>
  );
}
