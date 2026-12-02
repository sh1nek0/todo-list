import { expect, test } from '@playwright/test';

test('тема переключается с клавиатуры и сохраняется вместе с задачами', async ({ page }, testInfo) => {
  if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).fill('Проверить тёмную тему');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).press('Enter');
  await page.getByRole('checkbox').check();

  const toggle = page.getByRole('button', { name: 'Включить тёмную тему' });
  await toggle.focus();
  await toggle.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe('dark');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('checkbox')).toBeChecked();

  await page.getByRole('button', { name: 'Включить светлую тему' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('checkbox')).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

// Проверяем production-сборку в настоящем браузере: page.reload сохраняет localStorage.
test('задачи и статусы сохраняются после настоящей перезагрузки', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).fill('Подготовить тестовое задание');
  await page.getByRole('button', { name: 'Добавить' }).click();
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).fill('Выпить чашку кофе');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).press('Enter');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).fill('Проверить все детали');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).press('Enter');
  await page.getByRole('checkbox', { name: 'Выпить чашку кофе' }).check();
  await page.reload();

  await expect(page.getByRole('checkbox', { name: 'Выпить чашку кофе' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Подготовить тестовое задание' })).not.toBeChecked();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33');

  await page.getByRole('button', { name: /^Готово/ }).click();
  await expect(page.getByRole('checkbox')).toHaveCount(1);
  await page.getByRole('button', { name: 'Удалить задачу «Выпить чашку кофе»' }).click();
  await page.reload();

  await expect(page.getByRole('checkbox')).toHaveCount(2);
  await expect(page.getByRole('checkbox', { name: 'Выпить чашку кофе' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('пустые задачи запрещены, длинный текст помещается на экране', async ({ page }, testInfo) => {
  // Для мобильного проекта проверяем минимальную поддерживаемую ширину в 320 px.
  if (testInfo.project.name === 'mobile') await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Добавить' })).toBeDisabled();
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).fill('   ');
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).press('Enter');
  await expect(page.getByRole('checkbox')).toHaveCount(0);

  const title = 'Очень длинная задача: ' + 'важное '.repeat(20);
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).fill(title);
  await page.getByRole('textbox', { name: 'Что нужно сделать?' }).press('Enter');
  await expect(page.getByRole('checkbox', { name: title.trim() })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
