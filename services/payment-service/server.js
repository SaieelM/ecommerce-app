const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4004;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpass',
  database: process.env.DB_NAME || 'ecommerce',
  waitForConnections: true,
  connectionLimit: 10
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'payment-service' }));

// Very basic mock card validation - NOT a real payment gateway
function validateCard({ cardNumber, expiry, cvv }) {
  const digitsOnly = (cardNumber || '').replace(/\s/g, '');
  if (!/^\d{13,19}$/.test(digitsOnly)) return 'Card number must be 13-19 digits';
  if (!/^\d{2}\/\d{2}$/.test(expiry || '')) return 'Expiry must be in MM/YY format';
  if (!/^\d{3,4}$/.test(cvv || '')) return 'CVV must be 3-4 digits';
  return null;
}

// POST /api/payment/checkout
// body: { cartId, cardNumber, expiry, cvv, cardholderName }
app.post('/api/payment/checkout', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { cartId, cardNumber, expiry, cvv, cardholderName } = req.body;

    const validationError = validateCard({ cardNumber, expiry, cvv });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (!cardholderName || cardholderName.trim().length === 0) {
      return res.status(400).json({ error: 'Cardholder name is required' });
    }

    const [items] = await conn.query(
      `SELECT ci.product_id, ci.quantity, p.price, p.stock, p.name
       FROM cart_items ci JOIN products p ON ci.product_id = p.id
       WHERE ci.cart_id = ?`,
      [cartId]
    );

    if (items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    for (const item of items) {
      if (item.stock < item.quantity) {
        return res.status(409).json({ error: `Not enough stock for ${item.name}` });
      }
    }

    const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
    const orderId = uuidv4();

    await conn.beginTransaction();

    await conn.query(
      'INSERT INTO orders (id, cart_id, total_amount, payment_method, status) VALUES (?, ?, ?, ?, ?)',
      [orderId, cartId, total.toFixed(2), 'card', 'PAID']
    );

    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await conn.query('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);

    await conn.commit();

    res.status(201).json({
      orderId,
      total: Number(total.toFixed(2)),
      status: 'PAID',
      message: 'Payment successful (mock transaction, no real charge was made)'
    });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Payment processing failed' });
  } finally {
    conn.release();
  }
});

// GET /api/payment/orders/:id
app.get('/api/payment/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [orders] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (orders.length === 0) return res.status(404).json({ error: 'Order not found' });
    const [items] = await pool.query(
      `SELECT oi.*, p.name FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
      [id]
    );
    res.json({ ...orders[0], items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.listen(PORT, () => console.log(`Payment service listening on port ${PORT}`));
