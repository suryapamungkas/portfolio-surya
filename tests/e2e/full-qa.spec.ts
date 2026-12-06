import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CORE_ROUTES = [
  '/',
  '/work',
  '/work/document-intelligence-pipeline',
  '/about',
  '/lab',
  '/contact',
];

test.describe('Phase 5 Full QA, Accessibility, Resilience & Performance Gates', () => {
  test('zero console errors/warnings, valid landmarks, and strict heading hierarchy across all routes', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Runs full route sweep in chromium');

    const issues: string[] = [];
    page.on('pageerror', (err) => {
      issues.push(`pageerror: ${err.message}`);
    });
    page.on('console', (msg) => {
      const type = msg.type();
      const text = msg.text();
      // Ignore Chromium headless ANGLE/SwiftShader internal ReadPixels driver info
      if (text.includes('GL Driver Message') && text.includes('ReadPixels')) {
        return;
      }
      if (type === 'error' || type === 'warning') {
        issues.push(`console.${type}: ${text}`);
      }
    });

    for (const route of CORE_ROUTES) {
      issues.length = 0;
      const res = await page.goto(route);
      expect(res?.status(), `${route} HTTP status`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

      // Landmarks (§10)
      await expect(page.locator('header#site-header')).toHaveCount(1);
      await expect(page.locator('nav[aria-label="Primary"]')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);
      await expect(page.locator('footer')).toHaveCount(1);

      // Heading outline (R4): single h1 in main, no skipped heading levels, zero headings in #boot
      const outline = await page.evaluate(() => {
        const bootHeadings = document.querySelectorAll(
          '#boot h1, #boot h2, #boot h3, #boot h4',
        ).length;
        const mainH1Count = document.querySelectorAll('main h1').length;
        const allHeadings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(
          (el) => Number(el.tagName.slice(1)),
        );

        const skipped: string[] = [];
        for (let i = 1; i < allHeadings.length; i++) {
          const prev = allHeadings[i - 1]!;
          const curr = allHeadings[i]!;
          if (curr > prev + 1) {
            skipped.push(`h${prev} -> h${curr}`);
          }
        }
        return { bootHeadings, mainH1Count, skipped };
      });

      expect(outline.bootHeadings, `${route} #boot headings`).toBe(0);
      expect(outline.mainH1Count, `${route} single <h1>`).toBe(1);
      expect(outline.skipped, `${route} skipped heading levels`).toEqual([]);
      expect(issues, `Console/page errors on ${route}`).toEqual([]);
    }

    // Verify 404 page renders cleanly without uncaught JS exceptions
    const pageErrors404: string[] = [];
    page.on('pageerror', (e) => pageErrors404.push(e.message));
    const res404 = await page.goto('/non-existent-route-404');
    expect(res404?.status()).toBe(404);
    await expect(page.locator('main h1')).toContainText('This route does not');
    expect(pageErrors404).toEqual([]);
  });

  test('axe-core WCAG 2.2 AA audit passes with zero serious or critical violations on all routes', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Runs axe audit in chromium');
    test.setTimeout(90_000);

    for (const route of CORE_ROUTES) {
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

      // Wait briefly on /lab so dynamic sandboxes mount and are audited too
      if (route === '/lab') {
        await expect(page.locator('#tuner-slider-density')).toBeVisible({ timeout: 10_000 });
      }

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );

      expect(
        blocking.map(
          (v) => `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.html).join(' | ')}`,
        ),
        `axe serious/critical violations on ${route}`,
      ).toEqual([]);
    }
  });

  test('Work filter syncs ?type=, toggles aria-pressed, and preserves single DOM list (R11)', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'Interactive JS filter test');

    await page.goto('/work');
    await expect(page.locator('main ul[role="list"] > li[data-flip-id]')).toHaveCount(12);

    const researchBtn = page.getByRole('button', { name: /Research/i });
    await researchBtn.click();

    await expect(page).toHaveURL(/\?type=research$/);
    await expect(researchBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('main ul[role="list"] > li[data-flip-id]')).toHaveCount(12);
    await expect(page.locator('main ul[role="list"] > li[data-flip-id]:not([hidden])')).toHaveCount(
      3,
    );
  });

  test('Command palette opens via Ctrl+K, navigates by keyboard, and restores focus on Esc', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name === 'no-js' || testInfo.project.name === 'mobile',
      'Desktop keyboard palette test',
    );

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    const triggerBtn = page.getByRole('button', { name: 'Open command palette' });
    await triggerBtn.focus();
    await page.keyboard.press('Control+k');

    const combobox = page.getByRole('combobox', { name: /Search pages, projects, and actions/i });
    await expect(combobox).toBeVisible();
    await expect(combobox).toBeFocused();

    // Close via Escape and verify focus returns to trigger button
    await page.keyboard.press('Escape');
    await expect(combobox).toBeHidden();
    await expect(triggerBtn).toBeFocused();

    // Reopen, filter for gocheck, and press Enter to navigate
    await page.keyboard.press('Control+k');
    await expect(combobox).toBeVisible();
    await combobox.fill('gocheck');
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/work\/gocheck$/);
    await expect(page.locator('main h1')).toContainText('gocheck');
  });

  test('Lab L1 & L2 experiments operate completely via keyboard and range controls', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'no-js', 'Client sandbox test');

    await page.goto('/lab');
    const canvas = page.locator('canvas[aria-label*="Decision boundary"]');
    await expect(canvas).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText('21 pts')).toBeVisible();

    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('2');
    await page.keyboard.press('Enter');
    await expect(page.getByText('22 pts')).toBeVisible();

    const densitySlider = page.locator('#tuner-slider-density');
    await expect(densitySlider).toBeVisible();
    await densitySlider.fill('22');
    await expect(page.locator('output[for="tuner-slider-density"]')).toContainText('22px');
  });

  test('Contact form validates inputs, rejects honeypot spam, and completes sandbox delivery', async ({
    page,
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Runs once in chromium');

    // 1. Server honeypot rejection
    const spamRes = await request.post('/api/contact', {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-forwarded-for': '203.0.113.41',
      },
      data: {
        name: 'Automated Bot',
        email: 'bot@invalid.test',
        intent: 'general',
        message: 'Attempting to submit filled honeypot field.',
        company: 'Spam Corp LLC',
      },
    });
    expect(spamRes.status()).toBe(400);

    // 2. Client validation + clean submission
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': '203.0.113.42' });
    await page.goto('/contact');

    await page.getByRole('button', { name: /Send message/i }).click();
    await expect(page.locator('#contact-name')).toHaveAttribute('aria-invalid', 'true');

    await page.locator('#contact-name').fill('Alex Rivera');
    await page.locator('#contact-email').fill('alex.rivera@company.test');
    await page
      .locator('#contact-message')
      .fill('Interested in discussing an applied AI document extraction build.');

    await page.getByRole('button', { name: /Send message/i }).click();
    await expect(page.getByText(/Message sent\. Thank you for reaching out\./i)).toBeVisible();
  });

  test('CLS guard <= 0.05 across full Home scroll and 320px zoom reflow without horizontal overflow', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Runs layout shift & 320px reflow in chromium');

    await page.addInitScript(() => {
      (window as Window & { __clsTotal?: number }).__clsTotal = 0;
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<
          PerformanceEntry & { hadRecentInput?: boolean; value?: number }
        >) {
          if (!entry.hadRecentInput && typeof entry.value === 'number') {
            (window as Window & { __clsTotal?: number }).__clsTotal =
              ((window as Window & { __clsTotal?: number }).__clsTotal ?? 0) + entry.value;
          }
        }
      });
      po.observe({ type: 'layout-shift', buffered: true });
    });

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');

    // Scripted scroll top -> bottom
    await page.evaluate(async () => {
      const total = document.documentElement.scrollHeight;
      for (let y = 0; y <= total; y += 320) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
      await new Promise((r) => setTimeout(r, 250));
    });

    const cls = await page.evaluate(
      () => (window as Window & { __clsTotal?: number }).__clsTotal ?? 0,
    );
    testInfo.annotations.push({ type: 'cls', description: `CLS=${cls.toFixed(4)}` });
    expect(cls).toBeLessThanOrEqual(0.05);

    // 320px width reflow (WCAG 1.4.10 / 400% zoom equivalent)
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const overflowHome = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflowHome).toBeLessThanOrEqual(1);

    await page.goto('/work');
    const overflowWork = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflowWork).toBeLessThanOrEqual(1);
  });

  test('WebGL failure drill: forced null WebGL context degrades cleanly to static CSS grid with zero errors and CLS <= 0.05', async ({
    browser,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'Runs WebGL drill in chromium');

    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.type() === 'warning') {
        errors.push(msg.text());
      }
    });

    await page.addInitScript(() => {
      (window as Window & { __clsDrill?: number }).__clsDrill = 0;
      const po = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<
          PerformanceEntry & { hadRecentInput?: boolean; value?: number }
        >) {
          if (!entry.hadRecentInput && typeof entry.value === 'number') {
            (window as Window & { __clsDrill?: number }).__clsDrill =
              ((window as Window & { __clsDrill?: number }).__clsDrill ?? 0) + entry.value;
          }
        }
      });
      po.observe({ type: 'layout-shift', buffered: true });

      const origGetContext = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error intentional override for WebGL failure drill
      HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
        if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') {
          return null;
        }
        return origGetContext.apply(this, [type as never, ...(rest as [])]);
      };
    });

    await page.goto('/');
    await expect(page.locator('[data-signal-field="fallback"]').first()).toBeVisible();
    await page.waitForTimeout(400);

    const clsHome = await page.evaluate(
      () => (window as Window & { __clsDrill?: number }).__clsDrill ?? 0,
    );
    expect(clsHome).toBeLessThanOrEqual(0.05);

    await page.goto('/lab');
    await expect(page.locator('[data-signal-field="fallback"]').first()).toBeVisible({
      timeout: 10_000,
    });
    expect(errors).toEqual([]);

    await context.close();
  });

  test('4x CPU throttle trace during Home scroll and route transition records frame pacing', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'CDP CPU throttle runs in chromium');
    test.setTimeout(90_000);

    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
    await page.waitForTimeout(500);

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const traceStats = await page.evaluate(async () => {
      let longTaskCount = 0;
      const po = new PerformanceObserver((list) => {
        longTaskCount += list.getEntries().length;
      });
      try {
        po.observe({ type: 'longtask', buffered: false });
      } catch {
        // Ignore if unsupported
      }

      const deltas: number[] = [];
      let running = true;
      let prev = performance.now();
      const loop = (now: number) => {
        deltas.push(now - prev);
        prev = now;
        if (running) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);

      const maxScroll = Math.min(2400, document.documentElement.scrollHeight - window.innerHeight);
      for (let y = 0; y <= maxScroll; y += 160) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 32));
      }
      running = false;
      po.disconnect();

      const valid = deltas.slice(1);
      const avgDelta =
        valid.length > 0 ? valid.reduce((acc, v) => acc + v, 0) / valid.length : 16.67;
      const maxDelta = valid.length > 0 ? Math.max(...valid) : 16.67;
      return {
        avgFps: Math.round(1000 / Math.max(1, avgDelta)),
        maxFrameMs: Number(maxDelta.toFixed(1)),
        longTaskCount,
      };
    });

    await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    testInfo.annotations.push({
      type: 'cpu-4x-trace',
      description: `avgFps=${traceStats.avgFps} maxFrameMs=${traceStats.maxFrameMs} longTasks=${traceStats.longTaskCount}`,
    });

    expect(traceStats.avgFps).toBeGreaterThanOrEqual(30);
  });
});
