// Use it after verifyToken. Only the admin can continue.
export function verifyAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Only the admin can do this" });
  }
  next();
}
