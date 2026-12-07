import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/work', '/work/document-intelligence-pipeline', '/about', '/lab', '/contact'];

test.describe('Phase 1 Foundation & No-JS verification', () => {
  test('renders full readable HTML without JavaScript on all routes', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    for (const route of ROUTES) {
      const response = await page.goto(route);
      expect(response?.status(), `Route ${route} status`).toBe(200);

      const html = await response?.text();
      expect(html, `No email literal in ${route}`).not.toMatch(
        /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
      );

      const viewportContent = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(viewportContent).toContain('width=device-width');
      expect(viewportContent).not.toMatch(/maximum-scale|user-scalable=no/i);

      await expect(page.locator('html')).not.toHaveAttribute('translate', 'no');
      await expect(page.locator('meta[name="keywords"]')).toHaveCount(0);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('main h1')).toBeVisible();
    }

    await page.goto('/');
    await expect(page.locator('main')).toContainText('Surya Pamungkas');
    await expect(page.locator('main')).toContainText('Document Intelligence Pipeline');
    await expect(page.locator('nav[aria-label="Primary"] a')).toHaveCount(4);

    await page.goto('/work');
    await expect(page.locator('main ul[role="list"] > li')).toHaveCount(17);
    await expect(page.locator('main a[href="/work/document-intelligence-pipeline"]')).toHaveCount(
      1,
    );
    await expect(page.locator('main a[href="/work/baru-lagi"]')).toHaveCount(1);

    await page.goto('/contact');
    await expect(page.locator('main form[action="/api/contact"]')).toBeVisible();

    await context.close();
  });
});
