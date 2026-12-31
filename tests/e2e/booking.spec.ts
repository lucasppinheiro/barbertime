import { expect, type Page, test } from "@playwright/test";

// Cada teste é uma conexão diferente para o limite de reservas por hora.
test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "X-Forwarded-For": crypto.randomUUID() });
});

const slots = (page: Page) => page.getByRole("button", { name: /^\d\d:\d\d$/ });

const confirm = (page: Page) =>
  page.getByRole("button", { name: "Reservar horário" });

const service = (page: Page, name: string) =>
  page.getByRole("link", { name: new RegExp(`^${name}`) });

/** Espera os horários e toca no primeiro. */
async function pickSlot(page: Page) {
  const slot = slots(page).first();
  const time = await slot.innerText();
  await slot.click();
  return time;
}

async function choose(page: Page) {
  await page.goto("/");
  await service(page, "Barba").click();
  return pickSlot(page);
}

async function identify(page: Page, name = "Ana Souza") {
  await page.getByLabel("Nome").fill(name);
  await page.getByLabel("Telefone com DDD").fill("43999991234");
}

test("reserva, consulta pelo link e cancela", async ({ page }) => {
  const time = await choose(page);
  await identify(page);
  await confirm(page).click();

  await expect(
    page.getByRole("heading", { name: "Horário reservado" }),
  ).toBeVisible();
  await expect(page.getByText(`às ${time}`)).toBeVisible();
  await expect(page.getByText("Em nome de Ana Souza")).toBeVisible();

  const calendar = await page.request.get(`${page.url()}/agenda.ics`);
  expect(await calendar.text()).toContain("SUMMARY:Barba na BarberTime");

  await page.reload();
  await page.getByRole("button", { name: "Cancelar reserva" }).click();
  await page.getByRole("button", { name: "Sim, cancelar" }).click();
  await expect(
    page.getByRole("heading", { name: "Reserva cancelada" }),
  ).toBeVisible();

  expect(await choose(page)).toBe(time);
});

test("avisa quem perdeu o horário e mantém o que já foi digitado", async ({
  page,
  browser,
}) => {
  const other = await browser.newPage({
    extraHTTPHeaders: { "X-Forwarded-For": crypto.randomUUID() },
  });
  const time = await choose(page);
  expect(await choose(other)).toBe(time);

  await identify(other, "Outra pessoa");
  await confirm(other).click();
  await expect(other.getByText("Em nome de Outra pessoa")).toBeVisible();

  await identify(page);
  await confirm(page).click();
  await expect(
    page.getByText("Esse horário acabou de ser reservado. Escolha outro."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: time })).toHaveCount(0);

  await pickSlot(page);
  await expect(page.getByLabel("Nome")).toHaveValue("Ana Souza");
  await confirm(page).click();
  await expect(page.getByText("Em nome de Ana Souza")).toBeVisible();
});

test("não duplica a reserva se a resposta se perder", async ({ page }) => {
  await choose(page);
  await identify(page);

  // O servidor grava, mas a resposta não chega ao navegador.
  await page.route(
    "**/api/appointments",
    async (route) => {
      await route.fetch();
      await route.abort();
    },
    { times: 1 },
  );
  await confirm(page).click();
  await expect(page.getByText(/Sem resposta do servidor/)).toBeVisible();

  await confirm(page).click();
  await expect(
    page.getByRole("heading", { name: "Horário reservado" }),
  ).toBeVisible();
});

test("aproveita o toque feito antes de o JavaScript carregar", async ({
  page,
}) => {
  let release = () => {};
  const loaded = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js", async (route) => {
    await loaded;
    await route.continue();
  });

  await page.goto("/", { waitUntil: "commit" });
  const tap = service(page, "Barba").click();
  await page.waitForTimeout(300);
  release();
  await tap;

  await pickSlot(page);
  await identify(page);
  await confirm(page).click();
  await expect(page.getByText("Em nome de Ana Souza")).toBeVisible();
});

test("mostra como corrigir nome e telefone", async ({ page }) => {
  await choose(page);
  await page.getByLabel("Telefone com DDD").fill("999");
  await confirm(page).click();

  await expect(page.getByText("Informe seu nome.")).toBeVisible();
  await expect(page.getByText(/Informe um telefone com DDD/)).toBeVisible();
  await expect(page.getByLabel("Nome")).toBeFocused();
});

test("abre mesmo com a agenda fora do ar e permite carregar de novo", async ({
  page,
}) => {
  await page.route("**/api/availability", (route) =>
    route.fulfill({ status: 503 }),
  );
  await page.goto("/");
  await service(page, "Barba").click();
  await expect(
    page.getByText("Não foi possível carregar os horários."),
  ).toBeVisible();

  await page.unroute("**/api/availability");
  await page.getByRole("button", { name: "Carregar de novo" }).click();
  await expect(slots(page).first()).toBeVisible();
});

test("funciona só com o teclado", async ({ page, isMobile }) => {
  test.skip(isMobile, "Celular não usa teclado físico.");
  await page.goto("/");
  await service(page, "Corte tradicional").focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Escolha o dia e o horário" }),
  ).toBeFocused();
  await slots(page).first().focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Ana Souza");
  await page.keyboard.press("Tab");
  await page.keyboard.type("43999991234");
  await page.keyboard.press("Enter");

  await expect(
    page.getByRole("heading", { name: "Horário reservado" }),
  ).toBeVisible();
});

test("volta uma etapa por vez e mantém as escolhas", async ({ page }) => {
  await choose(page);
  await identify(page);
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Escolha o dia e o horário" }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Escolha o serviço" }),
  ).toBeVisible();

  await service(page, "Corte e barba").click();
  await pickSlot(page);
  await expect(page.getByLabel("Nome")).toHaveValue("Ana Souza");
  await page.getByRole("button", { name: /1\. Serviço/ }).click();
  await expect(
    page.getByRole("heading", { name: "Escolha o serviço" }),
  ).toBeVisible();
});

test("recarregar mantém o serviço escolhido", async ({ page }) => {
  await choose(page);
  await page.reload();
  await expect(slots(page).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Barba/ })).toBeVisible();
});

test("não cria rolagem lateral", async ({ page }) => {
  await choose(page);
  const [content, screen] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(content).toBeLessThanOrEqual(screen);
});
