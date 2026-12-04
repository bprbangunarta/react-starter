/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// The demo accounts of the mock API (see README).
async function signIn(page: Page, username = 'admin') {
    await page.goto('/login');
    await page.getByPlaceholder('Email atau Username').fill(username);
    await page.getByPlaceholder('************************').fill('password');
    await page.getByRole('button', { name: 'Masuk' }).click();
}

test('an unknown address shows the full-screen 404', async ({ page }) => {
    await page.goto('/tidak-ada');

    await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Menu utama' })).toHaveCount(0);
});

test('a visitor without a session is sent to the sign-in page', async ({ page }) => {
    await page.goto('/audit-logs');

    await expect(page).toHaveURL(/\/login$/);
});

test('signs in and reads the audit log', async ({ page }) => {
    await signIn(page);

    await expect(page.getByRole('navigation', { name: 'Menu utama' })).toBeVisible();
    await page.getByRole('link', { name: 'Audit Logs' }).click();
    await expect(page.getByRole('heading', { name: 'Audit Logs' })).toBeVisible();
    await expect(page.getByRole('row').nth(1)).toBeVisible();

    await page.getByPlaceholder('Cari pengguna, kejadian, data, IP…').fill('auth.login');
    await expect(page.getByRole('row', { name: /auth\.login/ }).first()).toBeVisible();
});

test('an account with an expired password must set a new one first', async ({ page }) => {
    await signIn(page, 'kadaluarsa');

    await expect(page).toHaveURL(/\/password-expired$/);
});

test('File Manage: opens a folder, makes a folder and uploads a file', async ({ page }) => {
    await signIn(page);
    await page.getByRole('link', { name: 'File Manage' }).click();

    await page.getByRole('button', { name: /^Dokumen\s*Folder/ }).click();
    await expect(page.getByText('Prosedur Operasional.pdf')).toBeVisible();

    await page.getByRole('button', { name: 'Folder Baru' }).click();
    await page.getByLabel(/Nama/).fill('Arsip 2026');
    await page.getByRole('button', { name: 'Simpan' }).click();
    await expect(page.getByRole('button', { name: /^Arsip 2026\s*Folder/ })).toBeVisible();

    await page.getByRole('button', { name: 'Unggah' }).click();
    await page.getByLabel(/Pilih berkas/).setInputFiles({ name: 'ringkasan.pdf', mimeType: 'application/pdf', buffer: Buffer.alloc(2048) });
    await expect(page.getByText('Selesai', { exact: true })).toBeVisible({ timeout: 10_000 });
    await page.getByRole('button', { name: 'Tutup' }).click();
    await expect(page.getByRole('button', { name: /^ringkasan\.pdf/ })).toBeVisible();
});

test('Audit Logs: the date range calendar is styled and picks a range', async ({ page }) => {
    await signIn(page);
    await page.getByRole('link', { name: 'Audit Logs' }).click();

    await page.getByRole('button', { name: 'Rentang tanggal' }).click();
    // Unstyled, the day cells stretch far past the 28px of the compact calendar.
    const cell = await page.getByRole('gridcell').first().boundingBox();
    expect(cell?.width).toBeLessThan(40);

    // The calendar ends today, so take the first and the last day that can still be picked (whatever day it is).
    const days = page.locator('.rdp-day_button:not([disabled])');
    await days.first().click();
    await days.last().click();
    await expect(page.getByRole('button', { name: 'Rentang tanggal', exact: true })).toContainText('–');
});

test('the theme menu switches to dark, remembers it after a reload, and follows the system again', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await signIn(page);
    const html = page.locator('html');

    await page.getByRole('button', { name: 'Tema' }).click();
    await page.getByRole('menuitem', { name: 'Gelap' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', 'oklch(0.17 0.012 265)');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: 'Tema' }).click();
    await page.getByRole('menuitem', { name: 'Ikuti sistem' }).click();
    await expect(html).not.toHaveAttribute('data-theme', /.+/);
});

test('with no saved choice the page follows a dark system setting', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/login');

    await expect(page.locator('body')).toHaveCSS('background-color', 'oklch(0.17 0.012 265)');
});

test('the 500 screen shows a reference code to copy, and never the error text', async ({ page }) => {
    await page.goto('/ui-guideline/errors/500');

    await expect(page.getByRole('heading', { name: 'Terjadi kesalahan' })).toBeVisible();
    await expect(page.getByText(/^ERR-\d{8}-\d{6}-[0-9A-Z]{4}$/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Salin kode referensi' })).toBeVisible();
    await expect(page.getByRole('alert')).not.toContainText('Contoh galat');
});

test('a static error page follows the theme chosen in the app, not only the system one', async ({ page }) => {
    // The static pages are served by the web server in production; here the file is handed to the browser at an address of the app.
    await page.route('**/static-error', (route) => route.fulfill({ contentType: 'text/html', body: readFileSync('error-pages/503.html', 'utf8') }));
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.goto('/static-error');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('body')).toHaveCSS('background-color', 'oklch(0.17 0.012 265)');
});
