import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "index.html",
        ),
        login: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "login/index.html",
        ),
        signup: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "signup/index.html",
        ),
        forgotPassword: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "forgot-password/index.html",
        ),
        businesses: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "businesses/index.html",
        ),
        customerDashboard: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "customer-dashboard/index.html",
        ),
        businessDashboard: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "business-dashboard/index.html",
        ),
        newRequest: resolve(
          fileURLToPath(new URL(".", import.meta.url)),
          "new-request/index.html",
        ),
      },
    },
  },
});
