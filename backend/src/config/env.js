// The only file that reads process.env, so settings are easy to find.
function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} is missing`);
  return value;
}

export const env = {
  get port() {
    return process.env.PORT || 5000;
  },
  get mongoUri() {
    return required("MONGODB_URI");
  },
  get jwtSecret() {
    return required("JWT_SECRET");
  },
  get clientUrls() {
    const urls = process.env.CLIENT_URL || "http://localhost:5173";
    return urls.split(",").map((url) => url.trim().replace(/\/$/, ""));
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
};
