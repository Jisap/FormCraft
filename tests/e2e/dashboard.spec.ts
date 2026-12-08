import { expect, test } from "@playwright/test";
import "dotenv/config";
import { Client } from "pg";

const password = "Str0ng-Pass-123!";
const runId = Date.now();
const email = `e2e+dashboard-${runId}@formcraft.test`;
const name = "Usuario E2E";
const formTitle = `Formulario ${runId}`;
const renamedTitle = `${formTitle} renombrado`;

async function deleteTestUser() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();
    await client.query('delete from "User" where email = $1', [email]);
  } finally {
    await client.end();
  }
}

test.afterAll(async () => {
  await deleteTestUser();
});

test("registro, CRUD de formularios y cierre de sesión", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Nombre").fill(name);
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: /Hola, Usuario E2E/ })).toBeVisible();

  await page.getByRole("link", { name: "Formularios" }).first().click();
  await expect(page).toHaveURL(/\/forms$/);

  // Crear
  await page.getByRole("button", { name: "Nuevo formulario" }).click();
  const createDialog = page.getByRole("dialog");
  await createDialog.getByLabel("Título").fill(formTitle);
  await createDialog.getByRole("button", { name: "Crear" }).click();
  await expect(page.getByText(formTitle, { exact: true })).toBeVisible();

  // Renombrar
  await page.getByRole("button", { name: `Acciones de ${formTitle}` }).click();
  await page.getByRole("menuitem", { name: "Renombrar" }).click();
  const renameDialog = page.getByRole("dialog");
  await renameDialog.getByLabel("Título").fill(renamedTitle);
  await renameDialog.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText(renamedTitle, { exact: true })).toBeVisible();

  // Duplicar
  await page.getByRole("button", { name: `Acciones de ${renamedTitle}` }).click();
  await page.getByRole("menuitem", { name: "Duplicar" }).click();
  const copyTitle = `Copia de ${renamedTitle}`;
  await expect(page.getByText(copyTitle, { exact: true })).toBeVisible();
  const copyActions = page.locator(`[aria-label="Acciones de ${copyTitle}"]`);

  // Eliminar la copia
  await copyActions.first().click();
  await page.getByRole("menuitem", { name: "Eliminar" }).click();
  const deleteDialog = page.getByRole("alertdialog");
  await deleteDialog.getByRole("button", { name: "Eliminar" }).click();
  await expect(page.getByText(copyTitle, { exact: true })).toHaveCount(0);

  // Persistencia tras recargar
  await page.reload();
  await expect(page.getByText(renamedTitle, { exact: true })).toBeVisible();

  // Cerrar sesión
  await page
    .locator("aside")
    .getByRole("button", { name: new RegExp(name) })
    .click();
  await page.getByRole("menuitem", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/);

  // Ruta protegida
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});
