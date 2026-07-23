const jwt = require("jsonwebtoken");

// Reads the "Authorization: Bearer <token>" header, verifies it was really
// signed by this server (using JWT_SECRET), and attaches the real user's
// ID to req.userId for the route to use. Rejects the request entirely if
// the token is missing, malformed, or expired.
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({
        error: "Unauthorized",
        message: "You need to be logged in to do that.",
      });
  }

  try {
    const token = header.split(" ")[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({
        error: "Unauthorized",
        message: "Your session has expired — please log in again.",
      });
  }
}

module.exports = requireAuth;
