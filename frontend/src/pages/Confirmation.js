import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { paymentApi } from '../api';

export default function Confirmation() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    paymentApi.getOrder(orderId).then(setOrder).catch((e) => setError(e.message));
  }, [orderId]);

  if (error) return <p className="error-text">{error}</p>;
  if (!order) return <p className="muted">Loading order&hellip;</p>;

  return (
    <div className="confirmation-page">
      <div className="confirmation-mark">&#10003;</div>
      <h1>Order confirmed</h1>
      <p className="muted">Order ID: {order.id}</p>
      <ul className="cart-list">
        {order.items.map((item) => (
          <li className="cart-row" key={item.id}>
            <div className="cart-row-info">
              <span>{item.name} &times; {item.quantity}</span>
            </div>
            <p className="line-total">${(item.unit_price * item.quantity).toFixed(2)}</p>
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <span>Total paid</span>
        <span className="cart-total">${Number(order.total_amount).toFixed(2)}</span>
      </div>
      <Link to="/" className="btn-primary">Continue shopping</Link>
    </div>
  );
}
