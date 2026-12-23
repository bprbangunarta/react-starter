import { expect, test } from '@playwright/test';

test('an operator does not see or open what the role may not', async ({ page }) => {
    await page.goto('/login');
    await page.getByPlaceholder('Email atau Username').fill('rina');
    await page.locator('input[type=password]').fill('password');
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    await expect(page.getByRole('link', { name: 'Audit Logs' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Pengaturan' })).toHaveCount(0);
    await page.goto('/users');
    await expect(page.getByRole('heading', { name: 'Akses ditolak' })).toBeVisible();
});
