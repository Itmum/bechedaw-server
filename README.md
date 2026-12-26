# Bechedaw Server

The API of Bechedaw, a marketplace for used things in Bangladesh. It is made with Express and MongoDB.

- **Live server:** https://bechedaw-server-lnfa.vercel.app
- **Live website:** https://bechedaw-client-ruddy.vercel.app

## API

"Login" means that the request needs `Authorization: Bearer <token>`.

| Method | Address                    | Who can use it  | What it does                         |
| ------ | -------------------------- | --------------- | ------------------------------------ |
| GET    | /categories                | Everybody       | All categories                       |
| GET    | /listings                  | Everybody       | Active products, `search`, `category` |
| GET    | /listings/:id              | Everybody       | One active product                   |
| GET    | /listings/my               | Approved seller | The seller's own products            |
| GET    | /listings/admin            | Admin           | All products                         |
| POST   | /listings                  | Approved seller | Add a product                        |
| PATCH  | /listings/:id              | Approved seller | Edit a product                       |
| DELETE | /listings/:id              | Approved seller | Delete a product                     |
| PATCH  | /listings/:id/status       | Admin           | Approve or reject a product          |
| POST   | /orders                    | Login           | Start an order                       |
| GET    | /orders/my                 | Login           | The buyer's orders                   |
| GET    | /orders/sales              | Approved seller | The seller's sales                   |
| PATCH  | /orders/:id/status         | Login           | Seller: shipped. Buyer: delivered    |
| POST   | /payments/checkout         | Login           | Make a Stripe payment page           |
| POST   | /payments/check            | Login           | Ask Stripe if the order is paid      |
| POST   | /reviews                   | Login           | Review a delivered order             |
| GET    | /reviews/seller/:sellerId  | Everybody       | Reviews of a seller                  |
| GET    | /users/me                  | Login           | The logged in user                   |
| GET    | /users                     | Admin           | All users                            |
| PATCH  | /users/:id/seller-status   | Admin           | Approve or reject a seller           |
| PATCH  | /users/:id/block           | Admin           | Block or unblock a user              |
| GET    | /stats/admin               | Admin           | Numbers for the dashboard            |

## npm packages

`express`, `mongodb`, `jose`, `stripe`, `cors`, `dotenv`

## Run it on your computer

1. Run `npm install`.
2. Make a `.env` file with these names and your own values:

   ```
   PORT=5000
   MONGODB_URI=
   DB_NAME=
   CLIENT_URL=http://localhost:3000
   STRIPE_SECRET_KEY=
   ```

3. Run `npm run dev`
