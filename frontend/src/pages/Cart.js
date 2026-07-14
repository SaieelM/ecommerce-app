import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cartApi } from '../api';
import { useCart } from '../App';

export default function Cart() {
  const { cartId, refreshCartCount } = useCart();
  const [cart, setCart] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const load = useCallback(() => {
    if (!cartId) return;
    cartApi.getCart(cartId).then(setCart).catch((e) => setError(e.message));
  }, [cartId]);

  useEffect(() => {
    load();
  }, [load]);

  const updateQuantity = async (productId, quantity) => {
    await cartApi.setQuantity(cartId, productId, quantity);
    load();
    refreshCartCount();
  };

  const removeItem = async (productId) => {
    await cartApi.removeItem(cartId, productId);
    load();
    refreshCartCount();
  };

  if (error) return <p className="error-text">Couldn't load your cart: {error}</p>;
  if (!cart) return <p className="muted">Loading cart&hellip;</p>;

  return (
    <div className="cart-page">
      <h1>Your cart</h1>
      {cart.items.length === 0 ? (
        <div className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn-primary">Start browsing</Link>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {cart.items.map((item) => (
              <li className="cart-row" key={item.product_id}>
                <img src={item.image_url} alt={item.name} />
                <div className="cart-row-info">
                  <Link to={`/product/${item.product_id}`}>{item.name}</Link>
                  <p className="muted">${Number(item.price).toFixed(2)} each</p>
                </div>
                <div className="quantity-row">
                  <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} aria-label="Decrease quantity">&minus;</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} aria-label="Increase quantity">+</button>
                </div>
                <p className="line-total">${(item.price * item.quantity).toFixed(2)}</p>
                <button className="remove-link" onClick={() => removeItem(item.product_id)}>Remove</button>
              </li>
            ))}
          </ul>
          <div className="cart-summary">
            <span>Total</span>
            <span className="cart-total">${cart.total.toFixed(2)}</span>
          </div>
          <button className="btn-primary" onClick={() => navigate('/payment')}>
            Proceed to payment
          </button>
        </>
      )}
    </div>
  );
}
