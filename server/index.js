import express from 'express';
import { pool } from './db.js';

const app = express();
app.use(express.json());

const TEXTURES = ['oak', 'walnut', 'white', 'grey'];

// Saved values win; otherwise fall back to the product defaults.
const SELECT = `
  SELECT f.id, f.name,
         COALESCE(c.length, f.length) AS length,
         COALESCE(c.width,  f.width)  AS width,
         COALESCE(c.height, f.height) AS height,
         COALESCE(c.texture, 'oak')   AS texture,
         c.updated_at
  FROM furniture f
  LEFT JOIN configurations c ON c.furniture_id = f.id`;

app.get('/api/furniture', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`${SELECT} ORDER BY f.id`);
    res.json(rows);
  } catch (err) { next(err); }
});

app.put('/api/furniture/:id/configuration', async (req, res, next) => {
  const id = Number(req.params.id);
  const { length, width, height, texture } = req.body ?? {};
  const validSize = (n) => Number.isInteger(n) && n >= 100 && n <= 5000;

  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid furniture id' });
  }
  if (![length, width, height].every(validSize)) {
    return res.status(400).json({ error: 'Dimensions must be whole numbers from 100 to 5000 mm' });
  }
  if (!TEXTURES.includes(texture)) {
    return res.status(400).json({ error: 'Unknown texture' });
  }

  try {
    // $1..$5 are parameters, which prevents SQL injection.
    await pool.query(
      `INSERT INTO configurations (furniture_id, length, width, height, texture)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (furniture_id) DO UPDATE
       SET length = $2, width = $3, height = $4, texture = $5, updated_at = now()`,
      [id, length, width, height, texture]
    );
    const { rows } = await pool.query(`${SELECT} WHERE f.id = $1`, [id]);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23503') return res.status(404).json({ error: 'Furniture not found' });
    next(err);
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Request failed. Check the server log.' });
});

app.listen(4000, () => console.log('API on http://localhost:4000'));
