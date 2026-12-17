# OnyxView furniture configurator
React (Vite) + Node/Express + PostgreSQL.

## Run it
Needs Node 20.6+ and PostgreSQL.

1. Database:
   `createdb -U postgres onyxview`
   `psql -U postgres -d onyxview -f database/schema.sql`
2. API (terminal 1): `cd server`, `npm install`, copy `.env.example` to `.env`,
   set your password, `npm start`
3. Frontend (terminal 2): `cd client`, `npm install`, `npm run dev`, open http://localhost:5173

## Structure
- `client/src`: `App` (list and selection), `Editor` (form), `Preview` (Three.js scene), `models.js` (furniture built from boxes), `textures.js` (canvas skins), `api.js` (all HTTP calls)
- `server`: `index.js` (routes, validation, SQL), `db.js` (connection pool)
- `database/schema.sql`: tables and sample products

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/furniture | Products merged with saved configurations |
| PUT | /api/furniture/:id/configuration | Create or replace a configuration |

Body: `{"length":2000,"width":800,"height":850,"texture":"walnut"}`

## How it works
**Frontend to backend.** `api.js` uses `fetch` with JSON. In development, Vite forwards
`/api` to port 4000, so no CORS setup is needed.

**Backend processing.** `express.json()` parses the body. The route validates the id,
dimensions and texture, returning 400 for bad input and 404 for an unknown product.

**Storage.** `furniture` holds defaults. `configurations` holds at most one row per product
(`furniture_id` is its primary key). Reading uses a LEFT JOIN with COALESCE, so saved
values replace defaults. CHECK constraints guard the data a second time.

**Clicking Save**
1. The form's `submit` handler converts the input strings to numbers.
2. `PUT /api/furniture/1/configuration` is sent.
3. Express validates and runs a parameterised `INSERT ... ON CONFLICT DO UPDATE`.
4. The API reads the row back and returns it.
5. React replaces that item in state, so the list updates without a reload.
6. After a refresh, GET returns the saved values from PostgreSQL.

## Demo script
1. Show the four products. Select Sofa, change length and texture; the preview updates.
2. Save, then refresh the page: the values remain.
3. Run `SELECT * FROM configurations;` in psql.
4. Stop and restart the API, refresh again.

## Limitations
One shared configuration per product (no users or history); no automated tests;
models are simplified shapes built in code.
