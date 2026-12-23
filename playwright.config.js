import { defineConfig, devices } from "@playwright/test";

// Pruebas de extremo a extremo contra la interfaz real.
// La API debe estar corriendo en http://127.0.0.1:8000 con los datos de demostración
// sembrados (scripts/sembrar_catalogo.py) y la base de demostración de la memoria.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [["list"], ["html", { outputFolder: "e2e/inf", open: "never" }]] : "list",
  outputDir: "e2e/res",
  use: {
    baseURL: "http://localhost:5173",
    locale: "es-PE",
    timezoneId: "America/Lima",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"] } },
  ],
});
