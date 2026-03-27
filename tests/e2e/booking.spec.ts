import { expect, test } from "@playwright/test";

test("creates a booking and shows the public confirmation summary", async ({
  page,
}) => {
  const uniqueCustomer = `Teste ${Date.now()}`;

  await page.goto("/");
  await page.getByLabel("Nome completo").fill(uniqueCustomer);
  await page.getByLabel("Telefone").fill("11999991234");
  await page.getByLabel("Serviço").selectOption("barba");

  const dateSelect = page.getByLabel("Data");
  const slotSelect = page.getByLabel("Horário");

  await expect(dateSelect).toBeEnabled();
  await dateSelect.selectOption({ index: 0 });
  await expect(slotSelect).toBeEnabled();
  await slotSelect.selectOption({ index: 0 });
  await page.getByLabel(/Observações/i).fill("Fluxo E2E");
  await page.getByRole("button", { name: "Confirmar agendamento" }).click();

  await expect(page.getByText("Horário reservado com sucesso.")).toBeVisible();
  await expect(page.getByText(uniqueCustomer)).toBeVisible();
  await expect(page.getByText("Próximos passos")).toBeVisible();
  await expect(page.getByText("Observações: Fluxo E2E")).toBeVisible();
  await expect(page.getByText("Painel admin")).toHaveCount(0);
  await expect(page.getByText(uniqueCustomer)).toBeVisible();
});
