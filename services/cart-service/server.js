const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4003;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpass',
  database: process.env.DB_NAME || 'ecommerce',
  waitForConnections: true,
  connectionLimit: 10
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'cart-service' }));

// POST /api/cart - create a new cart, returns cartId
app.post('/api/cart', async (req, res) => {
  try {
    const cartId = uuidv4();
    await pool.query('INSERT INTO carts (id) VALUES (?)', [cartId]);
    res.status(201).json({ cartId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create cart' });
  }
});

// GET /api/cart/:cartId - view cart with product details and total
app.get('/api/cart/:cartId', async (req, res) => {
  try {
    const { cartId } = req.params;
    const [items] = await pool.query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.image_url
       FROM cart_items ci JOIN products p ON ci.product_id = p.id
       WHERE ci.cart_id = ?`,
      [cartId]
    );
    const total = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
    res.json({ cartId, items, total: Number(total.toFixed(2)) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// POST /api/cart/:cartId/items - add item (or increment quantity)
app.post('/api/cart/:cartId/items', async (req, res) => {
  try {
    const { cartId } = req.params;
    const { productId, quantity = 1 } = req.body;

    // ensure cart exists
    await pool.query('INSERT IGNORE INTO carts (id) VALUES (?)', [cartId]);

    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [cartId, productId, quantity]
    );
    res.status(201).json({ message: 'Item added to cart' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add item' });
  }
});

// PUT /api/cart/:cartId/items/:productId - set exact quantity
app.put('/api/cart/:cartId/items/:productId', async (req, res) => {
  try {
    const { cartId, productId } = req.params;
    const { quantity } = req.body;
    if (quantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [cartId, productId]);
    } else {
      await pool.query(
        'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ?',
        [quantity, cartId, productId]
      );
    }
    res.json({ message: 'Cart updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// DELETE /api/cart/:cartId/items/:productId
app.delete('/api/cart/:cartId/items/:productId', async (req, res) => {
  try {
    const { cartId, productId } = req.params;
    await pool.query('DELETE FROM cart_items WHERE cart_id = ? AND product_id = ?', [cartId, productId]);
    res.json({ message: 'Item removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

app.listen(PORT, () => console.log(`Cart service listening on port ${PORT}`));
