# Fieldstone Goods — Microservice E-Commerce Demo

A containerized e-commerce storefront with four independent pages, each backed
by its own microservice, its own server, and a shared MySQL database.

## Architecture

```
                        ┌─────────────────────┐
                        │   React Frontend     │  (nginx, port 3000)
                        └───────────┬──────────┘
          ┌───────────────┬─────────┼─────────┬───────────────┐
          │               │                    │               │
   ┌──────▼─────┐  ┌──────▼──────┐   ┌────────▼───────┐  ┌────▼──────────┐
   │  Browse    │  │  Catalog    │   │  Cart          │  │  Payment       │
   │  Service   │  │  Service    │   │  Service       │  │  Service       │
   │  :4001     │  │  :4002      │   │  :4003         │  │  :4004         │
   └──────┬─────┘  └──────┬──────┘   └────────┬───────┘  └────┬──────────┘
          │               │                    │               │
          └───────────────┴─────────┬──────────┴───────────────┘
                                    │
                            ┌───────▼────────┐
                            │   MySQL 8.0     │  (port 3306)
                            └────────────────┘
```

| Page              | Frontend route         | Microservice      | Port |
|-------------------|-------------------------|--------------------|------|
| Browse            | `/`                     | browse-service     | 4001 |
| Product listing   | `/product/:id`          | catalog-service    | 4002 |
| Cart              | `/cart`                 | cart-service       | 4003 |
| Payment           | `/payment`               | payment-service    | 4004 |

Each service is a standalone Express app with its own `package.json`,
`Dockerfile`, and process — you can build, deploy, scale, or replace any one
of them independently. They all read/write the same MySQL database (a common,
practical pattern for a starter microservice split before you're ready to give
each service its own datastore).

## Project layout

```
ecommerce-app/
├── docker-compose.yml
├── mysql/
│   └── init.sql              # schema + seed data, auto-run on first boot
├── services/
│   ├── browse-service/       # GET categories, GET/search products
│   ├── catalog-service/      # GET single product + related products
│   ├── cart-service/         # create cart, add/update/remove items
│   └── payment-service/      # mock checkout, order creation
└── frontend/                 # React app (Browse, Product, Cart, Payment pages)
```

## Running everything with Docker

Requires Docker and Docker Compose.

```bash
cd ecommerce-app
docker compose up --build
```

This will:
1. Start MySQL and load `mysql/init.sql` (schema + sample products) on first boot.
2. Build and start all four Node microservices, each waiting for MySQL to be healthy.
3. Build the React app and serve it via nginx.

Then open:
- **Storefront:** http://localhost:3000
- **Browse service health:** http://localhost:4001/health
- **Catalog service health:** http://localhost:4002/health
- **Cart service health:** http://localhost:4003/health
- **Payment service health:** http://localhost:4004/health

To stop: `docker compose down` (add `-v` to also wipe the MySQL volume and
reseed from scratch next time).

## Connecting with MySQL Workbench

Once `docker compose up` is running, connect Workbench to:
- Host: `127.0.0.1`
- Port: `3306`
- Username: `root`
- Password: `rootpass`
- Schema: `ecommerce`

You can inspect/edit `mysql/init.sql` directly in Workbench and re-run
`docker compose up -d --force-recreate mysql` after `docker compose down -v`
to reseed with your changes.

## Running services individually (without Docker)

Each microservice can run on its own for local development:

```bash
cd services/browse-service
npm install
DB_HOST=127.0.0.1 DB_USER=root DB_PASSWORD=rootpass DB_NAME=ecommerce PORT=4001 npm start
```

Repeat for `catalog-service` (4002), `cart-service` (4003), `payment-service` (4004),
pointing `DB_HOST` at a MySQL instance you have running locally (or via
`docker compose up mysql` alone).

For the frontend in dev mode:

```bash
cd frontend
npm install
npm start
```

It reads API base URLs from `.env` (already set to `localhost:400x` to match
the ports above).

## Notes on the payment flow

The payment service performs **mock** payment processing only — it validates
card number/expiry/CVV format, decrements stock, creates an order record, and
clears the cart in a single DB transaction. No real payment gateway is called
and no card data is stored. Swap in Stripe/Braintree/etc. by replacing the
validation + charge logic in `services/payment-service/server.js` — the rest
of the flow (order creation, stock decrement, cart clearing) stays the same.

## Extending this for the future

- Give each microservice its own database/schema once traffic justifies it.
- Put an API gateway (e.g. Kong, or a simple Express proxy) in front of the
  four services so the frontend only ever talks to one host.
- Add an auth service and attach real user accounts to carts/orders instead
  of the anonymous `cartId` stored in `localStorage`.
- Add a Kubernetes manifest per service once you outgrow Compose.
