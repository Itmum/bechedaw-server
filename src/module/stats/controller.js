import {
  countActiveListingsInDB,
  countUsersInDB,
  getCategoryCountsFromDB,
  getSalesFromDB,
} from "./model.js";

// The numbers for the admin dashboard
export async function getAdminStats(req, res) {
  // Promise.all asks the four questions at the same time, so it is faster
  const [users, products, sales, categories] = await Promise.all([
    countUsersInDB(),
    countActiveListingsInDB(),
    getSalesFromDB(),
    getCategoryCountsFromDB(),
  ]);

  res.json({ users, products, orders: sales.orders, money: sales.money, categories });
}
