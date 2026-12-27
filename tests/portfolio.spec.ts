import {test, expect, type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function audit(page: Page) {
  const report = await new AxeBuilder({page})
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(report.violations.map(({id, nodes}) => [id, nodes.map(n => [n.target, n.failureSummary])])).toEqual([]);
}

test('links, SEO, resume and static assets', async ({page, request}) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto('/');
  await expect(page).toHaveTitle(/Wilson.*Senior Software Developer/);
  const canonical = new URL((await page.locator('link[rel=canonical]').getAttribute('href'))!).href;
  expect(JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())).toMatchObject({
    '@type': 'Person',
    url: canonical,
  });
  for (const file of [
    'robots.txt',
    'sitemap.xml',
    'icon.svg',
    'sky/day.webp',
    'sky/night.webp',
    'sky/day-mobile.webp',
    'sky/night-mobile.webp',
  ]) {
    const res = await request.get('/' + file);
    expect(res.status()).toBe(200);
    if (file === 'sitemap.xml') expect(await res.text()).toContain('<loc>' + canonical + '</loc>');
  }
  const download = page.waitForEvent('download');
  await page.getByRole('link', {name: 'Download resume'}).click();
  expect((await download).suggestedFilename()).toBe('Resume.pdf');
  const pdf = await request.get('/assets/Resume.pdf');
  expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
  expect(
    await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
        .filter(a => !document.getElementById(a.hash.slice(1)))
        .map(a => a.hash),
    ),
  ).toEqual([]);
  await page.evaluate(async () => {
    for (const img of document.images) {
      img.loading = 'eager';
      await img.decode();
    }
  });
  expect(errors).toEqual([]);
});

test('keyboard navigation, shortcuts, empty state and focus restoration', async ({page}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  const trigger = page.getByRole('button', {name: 'Open command palette'});
  await expect(page.locator('.time')).toHaveText(/\d\d:\d\d MYT/);
  await trigger.focus();
  await page.keyboard.press('Control+k');
  const query = page.getByRole('combobox');
  await expect(query).toBeFocused();
  await query.fill('nowhere');
  await expect(page.getByText('No matching commands')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Meta+k');
  await query.fill('pro');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#portfolio$/);
  await expect(page.locator('#portfolio')).toBeFocused();
  await expect(page.locator('.desk-nav [aria-current]')).toHaveText('Projects');
});

test('career, filtering, case studies, linked skills and photo gallery', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link', {name: /Esports roles/}).click();
  await expect(page.locator('#role-3 .job-body')).toBeVisible();
  await page.locator('#role-3 summary').press('Space');
  await expect(page.locator('#role-3 .job-body')).toBeHidden();
  await page.getByRole('button', {name: 'Infrastructure'}).click();
  await expect(page.locator('.project:visible')).toHaveCount(1);
  await page.locator('#mining summary').click();
  await expect(page.locator('#mining dl')).toBeVisible();
  const gallery = page.locator('#mining .preview');
  await gallery.press('Enter');
  const viewer = page.getByRole('dialog');
  await expect(viewer).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(viewer).toContainText('4 / 4');
  await viewer.getByRole('button', {name: 'Next photo'}).click();
  await expect(viewer).toContainText('1 / 4');
  await page.keyboard.press('Escape');
  await expect(gallery).toBeFocused();
  await page.getByRole('link', {name: /Vue.js in/}).click();
  await expect(page.locator('#calculator')).toBeInViewport();
  await page.getByRole('button', {name: 'Software'}).click();
  await expect(page.locator('.project:visible')).toHaveCount(2);
  await page.getByRole('button', {name: 'All', exact: true}).click();
  await expect(page.locator('.project:visible')).toHaveCount(3);
  await page.locator('.skill summary').nth(1).click();
  await expect(page.getByText('C#', {exact: true})).toBeVisible();
});

test('themes, accessible controls and contact actions', async ({page, context}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('/');
  await audit(page);
  await page.getByRole('button', {name: 'Switch color theme'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.education summary').click();
  await page.locator('#transfers summary').click();
  await audit(page);
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit(page);
  await page.keyboard.press('Escape');
  await page.locator('.talk').click();
  await page.getByRole('button', {name: 'Copy email address'}).click();
  await expect(page.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await page.locator('.email-row a').textContent(),
  );
  await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('href', 'tel:+60176452889');
  await expect(page.locator('a[href^="https://wa.me"]')).toHaveAttribute('href', 'https://wa.me/60176452889');
});

test('mobile navigation, reduced motion and layout through ultrawide', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/');
  await page.locator('.mobile-menu summary').click();
  await page.getByRole('navigation', {name: 'Mobile'}).getByText('Skills').click();
  await expect(page.locator('.mobile-menu nav')).toBeHidden();
  await expect(page.locator('#skills')).toBeInViewport();
  await page.locator('footer a').click();
  await expect(page.locator('.intro')).toBeInViewport();
  await expect(page.locator('#greeting')).toHaveCSS('animation-name', 'none');
  for (const width of [320, 375, 410, 620, 720, 721, 768, 820, 980, 981, 1024, 1280, 1536, 2560]) {
    await page.setViewportSize({width, height: width > 1200 ? 900 : 844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const bounds = await page.locator('.actions').boundingBox();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  }
});

test('core content, navigation and details work without JS', async ({browser, baseURL}) => {
  const page = await browser.newPage({baseURL, javaScriptEnabled: false, viewport: {width: 375, height: 812}});
  await page.goto('/');
  await expect(page.locator('.theme')).toBeHidden();
  await page.locator('.mobile-menu summary').click();
  await page.locator('.mobile-menu a[href="#resume"]').click();
  await expect(page.locator('#resume')).toBeInViewport();
  await page.locator('#role-2 summary').click();
  await expect(page.locator('#role-2 .job-body')).toBeVisible();
  await page.locator('#calculator summary').click();
  await expect(page.locator('#calculator dl')).toBeVisible();
  await expect(page.locator('#hero a[download]')).toHaveAttribute('href', '/assets/Resume.pdf');
  await page.close();
});

test('movement follows pointer only where enabled', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/');
  await expect(page.locator('#greeting')).toHaveCSS('animation-name', 'arrive');
  await expect(page.locator('.time')).toHaveText(/\d\d:\d\d MYT/);
  await page.mouse.move(580, 395);
  await expect(page.locator('.sky>span')).toHaveCSS('opacity', '1');
  await page.emulateMedia({reducedMotion: 'reduce'});
  await expect(page.locator('.sky>span')).toBeHidden();
});
