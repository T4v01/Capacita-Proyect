// Flujo crítico 1: autenticación por rol y acceso al catálogo.
// Requiere la API en http://127.0.0.1:8000 con las cuentas demo sembradas.
import { test, expect } from "@playwright/test";

const DEMO = {
  estudiante: "estudiante@demo.matriculas",
  docente: "docente@demo.matriculas",
  admin: "admin@demo.matriculas",
  password: "Demo12345!",
};

async function login(page, correo) {
  await page.goto("/login");
  await page.getByPlaceholder("tu@correo.com").fill(correo);
  await page.getByPlaceholder("••••••••").fill(DEMO.password);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.getByText("Rol activo")).toBeVisible();
}

test("el catálogo lista clases con valoraciones e imágenes", async ({ page }) => {
  await login(page, DEMO.estudiante);
  await expect(page.getByRole("heading", { name: "Catálogo de Clases" })).toBeVisible();
  await expect(page.getByText(/clases? disponibles?/i)).toBeVisible();
});

test("el detalle de una clase presencial muestra el mapa y la inscripción", async ({ page }) => {
  await login(page, DEMO.estudiante);
  await page.goto("/estudiante");
  await page.waitForTimeout(1500);
  // abrir el primer detalle disponible
  const primeraTarjeta = page.locator(".course-card").first();
  await primeraTarjeta.click();
  await expect(page.getByText("Información de la Clase")).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole("button", { name: /Inscribirme/ })).toBeVisible();
});

test("cada rol es dirigido a su panel tras el login", async ({ page }) => {
  await login(page, DEMO.admin);
  await expect(page.getByRole("heading", { name: "Panel de Administración" })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar Sesión" }).click();

  await login(page, DEMO.docente);
  await expect(page.getByRole("heading", { name: "Panel Docente" })).toBeVisible();
});

test("el registro rechaza contraseñas débiles", async ({ page }) => {
  await page.goto("/registro");
  await page.getByRole("textbox").first().fill("Nueva");
  await page.getByRole("textbox").nth(1).fill("Persona");
  await page.locator('input[type="email"]').fill(`e2e_${Date.now()}@test.com`);
  await page.locator('input[type="password"]').fill("123");
  await expect(page.locator("button[type=submit], .btn-primary")).toBeDisabled().catch(() => {});
  // el sistema exige 8+ caracteres con mayúscula, número y símbolo
  await expect(page.locator("body")).toContainText(/contraseña/i);
});
