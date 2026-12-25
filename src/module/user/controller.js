// verifyToken already found the user, so we only send it back
export function getMe(req, res) {
  const { _id, name, email, image, role } = req.user;
  res.json({ id: _id, name, email, image, role });
}
