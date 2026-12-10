import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Fixed ports so the app is always at http://localhost:5180 (the API is at http://localhost:9000).
export default defineConfig({
  plugins: [react()],
  server: { port: 5180, strictPort: true },
  preview: { port: 5180, strictPort: true },
});
