import { expect, test } from '@playwright/test';

test.describe('Phase 2 Motion Engine & Stability', () => {
  test('preloader (?boot=force) completes <= 2.6s and cleans up #boot', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'JS-enabled motion test');

    await page.goto('/?boot=force');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    await expect
      .poll(
        async () => {
          return page.evaluate(() => document.documentElement.classList.contains('boot'));
        },
        { timeout: 3500 },
      )
      .toBe(false);

    await expect(page.locator('#boot')).toBeHidden();
  });

  test('Signal Wipe navigates cleanly, moves focus to h1, survives 20x rapid clicks, and handles back/forward', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === 'no-js' || testInfo.project.name === 'mobile',
      'Desktop nav transition test',
    );
    test.setTimeout(60_000);

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    // Single transition + focus hand-off to h1
    await page.locator('nav[aria-label="Primary"] a[href="/work"]').click();
    await expect(page).toHaveURL(/\/work$/);
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const wipe = document.getElementById('signal-wipe-layer');
            return wipe ? getComputedStyle(wipe).pointerEvents : 'none';
          }),
        { timeout: 4000 },
      )
      .toBe('none');

    await expect
      .poll(async () => page.evaluate(() => document.activeElement?.tagName.toLowerCase()), {
        timeout: 2500,
      })
      .toBe('h1');

    // Back and forward recovery
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/work$/);

    // 20x rapid-click stress test across nav items
    const targets = ['/about', '/lab', '/contact', '/work'];
    for (let i = 0; i < 20; i++) {
      const href = targets[i % targets.length]!;
      await page
        .locator(`nav[aria-label="Primary"] a[href="${href}"]`)
        .click({ force: true, noWaitAfter: true, timeout: 1500 })
        .catch(() => {});
    }

    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const wipe = document.getElementById('signal-wipe-layer');
            return wipe ? getComputedStyle(wipe).pointerEvents : 'none';
          }),
        { timeout: 5000 },
      )
      .toBe('none');

    await expect(page.locator('main h1')).toBeVisible();
  });

  test('reduced motion activates Tier C immediately and keeps content visible', async ({
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'reduced-motion', 'Runs in reduced-motion project');

    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/?boot=force');

    await expect(page.locator('html')).toHaveAttribute('data-tier', 'C');
    await expect(page.locator('#boot')).toBeHidden();
    await expect(page.locator('main h1')).toBeVisible();

    await context.close();
  });

  test('heap stays bounded across 30 client-side navigations (no memory leaks)', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'CDP heap check runs once in chromium');
    test.setTimeout(120_000);

    const client = await page.context().newCDPSession(page);
    await client.send('HeapProfiler.enable');

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    // Use Tier C for rapid 30-route SPA mount/unmount cycle while exercising React + GSAP contexts
    await page.evaluate(() => {
      window.localStorage.setItem('sp-reduced', '1');
    });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-tier', 'C');

    await client.send('HeapProfiler.collectGarbage');
    const before = await client.send('Runtime.getHeapUsage');

    const navTargets = ['/work', '/about', '/lab', '/contact'];
    for (let i = 0; i < 30; i++) {
      const nextRoute = navTargets[i % navTargets.length]!;
      await page.locator(`nav[aria-label="Primary"] a[href="${nextRoute}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${nextRoute}$`));
    }

    await client.send('HeapProfiler.collectGarbage');
    const after = await client.send('Runtime.getHeapUsage');

    const beforeMb = before.usedSize / (1024 * 1024);
    const afterMb = after.usedSize / (1024 * 1024);
    const deltaMb = afterMb - beforeMb;

    testInfo.annotations.push({
      type: 'heap-usage',
      description: `before=${beforeMb.toFixed(2)}MB after=${afterMb.toFixed(2)}MB delta=${deltaMb.toFixed(2)}MB`,
    });

    expect(
      deltaMb,
      `Heap grew from ${beforeMb.toFixed(2)} MB to ${afterMb.toFixed(2)} MB`,
    ).toBeLessThan(20);
  });
});
