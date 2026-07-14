const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4002;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpass',
  database: process.env.DB_NAME || 'ecommerce',
  waitForConnections: true,
  connectionLimit: 10
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'catalog-service' }));

// GET /api/catalog/products/:id - full product detail
app.get('/api/catalog/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category FROM products p
       LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// GET /api/catalog/products/:id/related - related products in same category
app.get('/api/catalog/products/:id/related', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT p.id, p.name, p.price, p.image_url FROM products p
       WHERE p.category_id = (SELECT category_id FROM products WHERE id = ?)
       AND p.id != ? LIMIT 4`,
      [id, id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch related products' });
  }
});

app.listen(PORT, () => console.log(`Catalog service listening on port ${PORT}`));
