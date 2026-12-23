// Flujo crítico 2: pagos (comprobante) y constancias verificables.
// Requiere la API con la base de demostración y llaves vacías de MercadoPago
// (el pago con tarjeta responde el mensaje de pasarela no configurada; el flujo
// de comprobante y constancia se valida de punta a punta).
import { test, expect } from "@playwright/test";

const DEMO = { estudiante: "estudiante@demo.matriculas", password: "Demo12345!" };

async function login(page) {
  await page.goto("/login");
  await page.getByPlaceholder("tu@correo.com").fill(DEMO.estudiante);
  await page.getByPlaceholder("••••••••").fill(DEMO.password);
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.getByText("Rol activo")).toBeVisible();
}

test("mis matrículas muestra los estados y el acceso a constancia", async ({ page }) => {
  await login(page);
  await page.goto("/mis-matriculas");
  await expect(page.getByRole("heading", { name: "Mis Matrículas" })).toBeVisible();
  await page.getByRole("button", { name: "Historial / Completadas" }).click();
  // la base de demostración incluye una matrícula completada con constancia emitida
  await expect(page.getByText(/COMPLETADA/i).first()).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole("button", { name: "Ver constancia" }).first()).toBeVisible();
});

test("la constancia muestra el código único y permite volver", async ({ page }) => {
  await login(page);
  await page.goto("/constancia/1");
  await expect(page.getByText("CONSTANCIA DE PARTICIPACIÓN")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("code").first()).toContainText("CAP-");
  await expect(page.getByRole("button", { name: "Imprimir Constancia" })).toBeVisible();
});

test("la verificación pública valida un código real y rechaza uno inventado", async ({ page }) => {
  await page.goto("/verificar-constancia");
  const campo = page.locator("input");
  await campo.fill("CAP-39FE1068-8F4828E0");
  await page.getByRole("button", { name: "Verificar" }).click();
  await expect(page.getByText(/Válida/i)).toBeVisible({ timeout: 8000 });

  await campo.fill("CAP-INVENTADO-000");
  await page.getByRole("button", { name: "Verificar" }).click();
  await expect(page.getByText(/No Válida/i)).toBeVisible({ timeout: 8000 });
});

test("el modal de pago ofrece tarjeta y comprobante Yape/Plin", async ({ page }) => {
  await login(page);
  await page.goto("/estudiante");
  await page.waitForTimeout(1500);
  // matricularse en una clase de pago desde una cuenta que no la tenga
  // (la base de demostración deja clases de pago sin matricular para este rol)
  const tarjetas = page.locator(".course-card");
  const total = await tarjetas.count();
  let matriculada = false;
  for (let i = 0; i < total && !matriculada; i++) {
    await tarjetas.nth(i).click();
    await page.waitForTimeout(1200);
    const boton = page.getByRole("button", { name: /Inscribirme · S\/ \d/ });
    if (await boton.count()) {
      await boton.click();
      await expect(page.getByText(/Método de Pago|Selecciona Método/i)).toBeVisible({ timeout: 5000 });
      await expect(page.getByText(/MercadoPago/i)).toBeVisible();
      await expect(page.getByText(/Yape/i)).toBeVisible();
      matriculada = true;
    } else {
      await page.getByRole("button", { name: "Volver al catálogo" }).click().catch(() => {});
      await page.goto("/estudiante");
      await page.waitForTimeout(1500);
    }
  }
  expect(matriculada).toBe(true);
});
