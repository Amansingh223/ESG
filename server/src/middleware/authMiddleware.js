import jwt from "jsonwebtoken";

function getJwtSecret() {
  return process.env.JWT_SECRET || "dev-only-esg-sme-secret";
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      tenantId: String(user.tenantId),
      role: user.role,
      name: user.name,
      email: user.email
    },
    getJwtSecret(),
    { expiresIn: "8h" }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  try {
    req.user = jwt.verify(token, getJwtSecret());
    req.tenantId = req.user.tenantId;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}
