import { getCategoriesFromDB } from "./model.js";

export async function getCategories(req, res) {
  const categories = await getCategoriesFromDB();
  res.json(categories);
}
