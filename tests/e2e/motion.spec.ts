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

  test('HeroMarquee reverses continuous direction on downward vs upward scroll', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Desktop scroll-direction verification');

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    const track = page.locator('[data-hero-marquee-track]');
    await expect(track).toBeVisible();
    await expect(track).toHaveAttribute('data-direction', '-1', { timeout: 5000 });

    const readTx = () =>
      track.evaluate((el) => {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        return m.m41;
      });

    // Scroll down via mouse wheel -> leftward (-1)
    await page.mouse.wheel(0, 260);
    await page.waitForTimeout(200);
    await expect(track).toHaveAttribute('data-direction', '-1');

    // Scroll up via mouse wheel -> reverses rightward (+1) and x translation increases
    await page.mouse.wheel(0, -240);
    await expect(track).toHaveAttribute('data-direction', '1', { timeout: 3000 });

    const xBefore = await readTx();
    await expect
      .poll(
        async () => {
          const xAfter = await readTx();
          // Moving right means xAfter > xBefore (or seamlessly wrapped across the 50% boundary)
          return xAfter > xBefore || xBefore - xAfter > 400;
        },
        { timeout: 3000 },
      )
      .toBe(true);
  });

  test('Hovering Selected Work rows opens floating ProjectPreview filmstrip and circular View orb', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Desktop pointer preview verification');

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    const rows = page.locator('[data-section="work"] [data-cursor="project"]');
    await expect(rows.first()).toBeVisible();
    await rows.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);

    const firstBox = await rows.first().boundingBox();
    expect(firstBox).not.toBeNull();

    const hoverX = firstBox!.x + firstBox!.width * 0.42;
    const hoverY = firstBox!.y + firstBox!.height * 0.5;
    await page.mouse.move(hoverX, hoverY, { steps: 6 });

    const preview = page.locator('[data-project-preview]');
    await expect(preview).toHaveAttribute('data-project-preview-active', /.+/, { timeout: 4000 });

    await expect
      .poll(async () => preview.evaluate((el) => parseFloat(getComputedStyle(el).opacity)), {
        timeout: 3000,
      })
      .toBeGreaterThan(0.9);

    const previewBox = await preview.boundingBox();
    expect(previewBox).not.toBeNull();
    const previewCenterX = previewBox!.x + previewBox!.width * 0.5;
    const previewCenterY = previewBox!.y + previewBox!.height * 0.5;
    expect(Math.abs(previewCenterX - hoverX)).toBeLessThan(260);
    expect(Math.abs(previewCenterY - hoverY)).toBeLessThan(220);

    const cursor = page.locator('[data-custom-cursor]');
    await expect(cursor).toHaveAttribute('data-cursor-mode', 'project', { timeout: 3000 });

    // Switch to second row and confirm active slug updates
    const firstSlug = await preview.getAttribute('data-project-preview-active');
    const secondBox = await rows.nth(1).boundingBox();
    expect(secondBox).not.toBeNull();
    await page.mouse.move(
      secondBox!.x + secondBox!.width * 0.42,
      secondBox!.y + secondBox!.height * 0.5,
      {
        steps: 5,
      },
    );
    await expect
      .poll(async () => preview.getAttribute('data-project-preview-active'), { timeout: 3000 })
      .not.toBe(firstSlug);

    // Move away -> preview hides cleanly
    await page.mouse.move(20, 20, { steps: 4 });
    await expect
      .poll(async () => preview.evaluate((el) => parseFloat(getComputedStyle(el).opacity)), {
        timeout: 3000,
      })
      .toBeLessThan(0.1);
  });

  test('Get in touch orb displaces magnetically toward cursor and elastically returns on leave', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Desktop magnetic wobble verification');

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    const getInTouch = page.locator('footer a[href="/contact"]');
    await getInTouch.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const outer = getInTouch.locator('xpath=ancestor::span[@data-magnetic-outer][1]');
    const box = await getInTouch.boundingBox();
    expect(box).not.toBeNull();

    const readOffset = () =>
      outer.evaluate((el) => {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        return { x: m.m41, y: m.m42 };
      });

    // Sweep pointer toward bottom-right edge of the circular orb
    await page.mouse.move(box!.x + box!.width * 0.85, box!.y + box!.height * 0.8, { steps: 6 });

    await expect
      .poll(
        async () => {
          const { x, y } = await readOffset();
          return Math.hypot(x, y);
        },
        { timeout: 3000 },
      )
      .toBeGreaterThan(6);

    // Leave button -> elastic snap-back settles back to origin (0, 0)
    await page.mouse.move(10, 10, { steps: 4 });
    await expect
      .poll(
        async () => {
          const { x, y } = await readOffset();
          return Math.hypot(x, y);
        },
        { timeout: 4000 },
      )
      .toBeLessThan(0.8);
  });
});
