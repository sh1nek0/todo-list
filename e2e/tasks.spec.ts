import { expect, test } from '@playwright/test';

test('задачи и статусы сохраняются после настоящей перезагрузки', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('textbox').fill('Подготовить тестовое задание');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await page.getByRole('textbox').fill('Выпить чашку кофе');
  await page.getByRole('textbox').press('Enter');
  await page.getByRole('textbox').fill('Проверить все детали');
  await page.getByRole('textbox').press('Enter');
  await page.getByRole('checkbox', { name: 'Выпить чашку кофе' }).check();
  await page.reload();

  await expect(page.getByRole('checkbox', { name: 'Выпить чашку кофе' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Подготовить тестовое задание' })).not.toBeChecked();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33');
  await page.screenshot({ path: testInfo.outputPath('tasks.png'), fullPage: true });

  await page.getByRole('button', { name: /^Готово/ }).click();
  await expect(page.getByRole('checkbox')).toHaveCount(1);
  await page.getByRole('button', { name: 'Удалить задачу «Выпить чашку кофе»' }).click();
  await page.reload();

  await expect(page.getByRole('checkbox')).toHaveCount(2);
  await expect(page.getByRole('checkbox', { name: 'Выпить чашку кофе' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('пустые задачи запрещены, длинный текст помещается на экране', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Добавить' })).toBeDisabled();
  await page.screenshot({ path: testInfo.outputPath('empty.png'), fullPage: true });
  await page.getByRole('textbox').fill('   ');
  await page.getByRole('textbox').press('Enter');
  await expect(page.getByRole('checkbox')).toHaveCount(0);

  const title = 'Очень длинная задача: ' + 'важное '.repeat(20);
  await page.getByRole('textbox').fill(title);
  await page.getByRole('textbox').press('Enter');
  await expect(page.getByRole('checkbox', { name: title.trim() })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
