// Use it after verifyToken. Only a seller that the admin approved can continue.
export function verifySeller(req, res, next) {
  const { role, sellerStatus } = req.user;

  if (role !== "seller" || sellerStatus !== "approved") {
    return res.status(403).json({ message: "Only approved sellers can do this" });
  }
  next();
}
