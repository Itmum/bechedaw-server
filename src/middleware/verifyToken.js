import { createRemoteJWKSet, jwtVerify } from "jose";
import { getUserByIdFromDB } from "../module/user/model.js";

// The website makes the login tokens. This is the address of its public keys.
// With these keys we can check that a token is real.
const clientURL = process.env.CLIENT_URL;
const publicKeys = createRemoteJWKSet(new URL("/api/auth/jwks", clientURL));

// Checks who sent the request. The website sends: Authorization: Bearer <token>
export async function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Please log in first" });
  }

  let userId;
  try {
    const { payload } = await jwtVerify(token, publicKeys, { issuer: clientURL, audience: clientURL });
    userId = payload.sub; // "sub" is the id of the user
  } catch (error) {
    console.error("Token problem:", error.message);
    return res.status(401).json({ message: "Your login is not correct or too old" });
  }

  // We read the user from the database, so the role is always the newest one
  const user = await getUserByIdFromDB(userId);
  if (!user) {
    return res.status(401).json({ message: "This account does not exist" });
  }
  if (user.isBanned) {
    return res.status(403).json({ message: "This account is blocked" });
  }

  req.user = user; // the next functions can use it
  next();
}
