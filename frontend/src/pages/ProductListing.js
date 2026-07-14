import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { catalogApi, cartApi } from '../api';
import { useCart } from '../App';

export default function ProductListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cartId, refreshCartCount } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null);
    catalogApi.getProduct(id).then(setProduct).catch((e) => setError(e.message));
    catalogApi.getRelated(id).then(setRelated).catch(() => {});
  }, [id]);

  const handleAddToCart = async () => {
    if (!cartId) return;
    setStatus('adding');
    try {
      await cartApi.addItem(cartId, product.id, quantity);
      await refreshCartCount();
      setStatus('added');
    } catch (e) {
      setStatus(null);
      setError(e.message);
    }
  };

  if (error) return <p className="error-text">Couldn't load this product: {error}</p>;
  if (!product) return <p className="muted">Loading product&hellip;</p>;

  return (
    <div className="product-listing">
      <Link to="/" className="back-link">&larr; Back to browse</Link>
      <div className="product-detail">
        <div className="product-detail-image">
          <img src={product.image_url} alt={product.name} />
        </div>
        <div className="product-detail-info">
          <p className="product-category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-price">${Number(product.price).toFixed(2)}</p>
          <p className="product-description">{product.description}</p>
          <p className="stock-note">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <div className="quantity-row">
            <label htmlFor="qty">Quantity</label>
            <input
              id="qty"
              type="number"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            />
          </div>

          <button
            className="btn-primary"
            onClick={handleAddToCart}
            disabled={product.stock === 0 || status === 'adding'}
          >
            {status === 'adding' ? 'Adding...' : 'Add to cart'}
          </button>
          {status === 'added' && (
            <p className="success-text">
              Added to cart. <Link to="/cart">View cart &rarr;</Link>
            </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="related-section">
          <h2>You might also like</h2>
          <div className="product-grid">
            {related.map((r) => (
              <Link to={`/product/${r.id}`} className="product-card" key={r.id}>
                <div className="product-image-wrap">
                  <img src={r.image_url} alt={r.name} />
                  <span className="price-tag">
                    <span className="price-tag-hole" />${Number(r.price).toFixed(2)}
                  </span>
                </div>
                <h3>{r.name}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
