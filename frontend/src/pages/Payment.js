import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartApi, paymentApi } from '../api';
import { useCart } from '../App';

export default function Payment() {
  const { cartId, refreshCartCount } = useCart();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [form, setForm] = useState({ cardholderName: '', cardNumber: '', expiry: '', cvv: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!cartId) return;
    cartApi.getCart(cartId).then(setCart).catch((e) => setError(e.message));
  }, [cartId]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await paymentApi.checkout({ cartId, ...form });
      await refreshCartCount();
      navigate(`/confirmation/${result.orderId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (error && !cart) return <p className="error-text">{error}</p>;
  if (!cart) return <p className="muted">Loading&hellip;</p>;
  if (cart.items.length === 0) return <p className="muted">Your cart is empty. Add something before checking out.</p>;

  return (
    <div className="payment-page">
      <h1>Payment</h1>
      <div className="payment-layout">
        <form className="payment-form" onSubmit={handleSubmit}>
          <label>
            Cardholder name
            <input
              type="text"
              required
              value={form.cardholderName}
              onChange={handleChange('cardholderName')}
              placeholder="Jane Doe"
            />
          </label>
          <label>
            Card number
            <input
              type="text"
              required
              value={form.cardNumber}
              onChange={handleChange('cardNumber')}
              placeholder="4242 4242 4242 4242"
              maxLength={19}
            />
          </label>
          <div className="form-row">
            <label>
              Expiry (MM/YY)
              <input
                type="text"
                required
                value={form.expiry}
                onChange={handleChange('expiry')}
                placeholder="09/29"
                maxLength={5}
              />
            </label>
            <label>
              CVV
              <input
                type="text"
                required
                value={form.cvv}
                onChange={handleChange('cvv')}
                placeholder="123"
                maxLength={4}
              />
            </label>
          </div>
          {error && <p className="error-text">{error}</p>}
          <p className="muted small">This is a demo checkout. No real card is charged.</p>
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? 'Processing...' : `Pay $${cart.total.toFixed(2)}`}
          </button>
        </form>

        <aside className="order-summary">
          <h2>Order summary</h2>
          <ul>
            {cart.items.map((item) => (
              <li key={item.product_id}>
                <span>{item.name} &times; {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="cart-summary">
            <span>Total</span>
            <span className="cart-total">${cart.total.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
