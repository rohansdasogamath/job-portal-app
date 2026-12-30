import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const backend = loadEnv(mode, process.cwd(), "BACKEND_").BACKEND_URL || "http://localhost:5000";
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true, // the backend only accepts this address
      // The browser calls /api on this website, and Vite forwards it to the backend.
      // On Vercel, vercel.json does the same job.
      proxy: { "/api": backend },
    },
  };
});
