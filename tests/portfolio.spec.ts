import {test, expect, type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function audit(page: Page) {
  const report = await new AxeBuilder({page})
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(report.violations.map(({id, nodes}) => [id, nodes.map(n => [n.target, n.failureSummary])])).toEqual([]);
}

/** Opens the page with animation on and waits until the skyline, or its fallback, has taken over. */
async function openMoving(page: Page) {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/\b(gl|still)\b/, {timeout: 20000});
}

const jump = (page: Page, top: number) => page.evaluate(y => window.scrollTo({top: y, behavior: 'instant'}), top);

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
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Hi, I’m Wilson.');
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
    'sky/scene-map.webp',
    'sky/city-mask.webp',
    'sky/city-mask-mobile.webp',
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
  // Reopening straight away must not lose what is typed next.
  await trigger.evaluate((button: HTMLButtonElement) => {
    const dialog = document.querySelector('dialog')!;
    button.click();
    dialog.close();
    button.click();
  });
  await query.fill('pro');
  await expect(page.getByRole('option')).toHaveText(['Projects']);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#portfolio$/);
  await expect(page.locator('#portfolio')).toBeFocused();
  await expect(page.locator('.desk-nav [aria-current]')).toHaveText('Projects');
});

test('career, case studies, linked skills and photo gallery', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.stop')).toHaveCount(7);
  await expect(page.locator('.stop .year')).toHaveText(['2013', '2014', '2016', '2018', '2018', '2019', '2024']);
  await page.getByRole('link', {name: /Esports roles/}).click();
  await expect(page.locator('#role-4')).toBeInViewport();
  await expect(page.locator('.project h3').first()).toHaveText('GouziTV');
  await expect(page.locator('#mining .case')).toBeVisible();
  const third = page.locator('#mining .preview').nth(2);
  await third.press('Enter');
  const viewer = page.getByRole('dialog');
  await expect(viewer).toContainText('3 / 4');
  await page.keyboard.press('ArrowRight');
  await expect(viewer).toContainText('4 / 4');
  await viewer.getByRole('button', {name: 'Next photo'}).click();
  await expect(viewer).toContainText('1 / 4');
  await page.keyboard.press('Escape');
  await expect(third).toBeFocused();
  await page.getByRole('link', {name: /Vue.js in/}).click();
  await expect(page.locator('#calculator h3')).toBeInViewport();
  await page.getByRole('link', {name: /at Financial Link/}).click();
  await expect(page.locator('#role-2')).toBeInViewport();
});

test('loan example recalculates and matches its table', async ({page}) => {
  await page.goto('/');
  const slider = page.getByRole('slider', {name: 'Extra each month'});
  const saved = page.locator('.loan-result dd').first();
  await expect(saved).toHaveText(/RM 153,\d{3}/);
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(saved).toHaveText('RM 0');
  await expect(page.locator('.loan-year.free')).toHaveCount(0);
  await page.locator('.loan-table summary').click();
  await expect(page.locator('.loan-table tbody tr')).toHaveCount(35);
  await page.keyboard.press('Shift+Tab');
  await slider.press('End');
  const years = await page.locator('.loan-table tbody tr').count();
  await expect(page.locator('.loan-year.free')).toHaveCount(35 - years);
  await expect(page.locator('.loan-table tbody tr').last()).toContainText('RM 0');
});

test('themes, accessible controls and contact actions', async ({page, context}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('/');
  await audit(page);
  await page.getByRole('button', {name: 'Switch color theme'}).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.loan-table summary').click();
  await audit(page);
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit(page);
  await page.keyboard.press('Escape');
  await page.locator('.talk').click();
  await page.getByRole('button', {name: 'Copy email address'}).click();
  await expect(page.locator('.email-row [role=status]')).toHaveText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await page.locator('.email-row a').textContent(),
  );
  await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('href', 'tel:+60179875635');
  await expect(page.locator('a[href^="https://wa.me"]')).toHaveAttribute('href', 'https://wa.me/60179875635');
});

test('mobile navigation, reduced motion and layout through ultrawide', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/');
  await page.locator('.mobile-menu summary').click();
  await page.getByRole('navigation', {name: 'Mobile'}).getByText('Skills').click();
  await expect(page.locator('.mobile-menu nav')).toBeHidden();
  await expect(page.locator('#skills')).toBeInViewport();
  await page.locator('footer a').click();
  await expect(page.locator('#hero .stage-copy')).toBeInViewport();
  // With reduced motion nothing is animated, pinned or hidden, and no scene is started.
  await expect(page.locator('html')).not.toHaveClass(/\b(motion|gl)\b/);
  await expect(page.locator('.lettering.tall path').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.stage').first()).toHaveCSS('position', 'relative');
  for (const width of [320, 375, 410, 620, 720, 768, 820, 980, 981, 1024, 1280, 1536, 2560]) {
    await page.setViewportSize({width, height: width > 1200 ? 900 : 844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const bounds = await page.locator('.actions').boundingBox();
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
  }
});

test('core content and navigation work without JS', async ({browser, baseURL}) => {
  const page = await browser.newPage({baseURL, javaScriptEnabled: false, viewport: {width: 375, height: 812}});
  await page.goto('/');
  await expect(page.locator('.theme')).toBeHidden();
  await expect(page.locator('.pause')).toBeHidden();
  await expect(page.locator('.slider')).toBeHidden();
  await page.locator('.mobile-menu summary').click();
  await page.locator('.mobile-menu a[href="#resume"]').click();
  await expect(page.locator('#resume')).toBeInViewport();
  await expect(page.locator('#role-2 .details')).toBeVisible();
  await expect(page.locator('#calculator .case')).toBeVisible();
  await expect(page.locator('#mining img').first()).toHaveCSS('opacity', '1');
  await expect(page.locator('#hero a[download]')).toHaveAttribute('href', '/assets/Resume.pdf');
  await page.close();
});

test('the camera dives into the laptop, comes back at sunrise and keeps contact reachable', async ({page}) => {
  await openMoving(page);
  const copy = page.locator('#hero .stage-copy');
  await expect(copy).toHaveCSS('opacity', '1');
  // Text waiting for its animation has to be readable too.
  await audit(page);
  const pause = page.getByRole('button', {name: 'Pause city animation'});
  if (await pause.isVisible()) {
    await pause.click();
    await expect(page.locator('html')).toHaveAttribute('data-paused', '');
    await page.getByRole('button', {name: 'Play city animation'}).click();
    await jump(page, 700);
    await expect(copy).toHaveCSS('opacity', '0');
    await expect(copy).toHaveCSS('pointer-events', 'none');
    // Focusing faded copy brings the opening back.
    await page.locator('#hero .button.primary').focus();
    await expect(copy).toHaveCSS('opacity', '1');
  }
  await page.locator('.talk').click();
  await expect(page.locator('.finale .stage-copy')).toHaveCSS('opacity', '1', {timeout: 15000});
  await expect(page.locator('.email-row a')).toBeInViewport();
  if (await page.evaluate(() => document.documentElement.classList.contains('gl')))
    await expect(page.locator('html')).toHaveAttribute('data-tone', 'flip');
});

test('the career street walks sideways and links stop at the right role', async ({page}) => {
  await openMoving(page);
  await page.goto('/#role-2');
  await expect(page.locator('#role-2 .position')).toBeInViewport({timeout: 10000});
  await page.reload();
  await expect(page.locator('#role-2 .position')).toBeInViewport({timeout: 10000});
  const section = await page.locator('.journey').evaluate(e => {
    const box = e.getBoundingClientRect();
    return {top: box.top + scrollY, length: box.height};
  });
  await jump(page, section.top);
  await expect(page.locator('#role-4 .position')).toBeInViewport();
  await expect(page.locator('#role-0 .position')).not.toBeInViewport();
  await jump(page, section.top + section.length - 900);
  await expect(page.locator('#role-0 .position')).toBeInViewport();
  await expect(page.locator('#role-0 .details')).toHaveCSS('opacity', '1');
});

test('prints as a one-page resume, even part-way through the animations', async ({page}) => {
  await openMoving(page);
  await jump(page, 2500);
  await page.waitForTimeout(500);
  const pdf = (await page.pdf({preferCSSPageSize: true})).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  await page.emulateMedia({media: 'print'});
  const jobs = page.locator('.stop:not([data-kind=Study])');
  await expect(jobs.last().locator('.details')).toBeHidden();
  const [oldest, newest] = [await jobs.first().boundingBox(), await jobs.last().boundingBox()];
  expect(newest!.y).toBeLessThan(oldest!.y);
  await expect(page.locator('#calculator h3')).toHaveText('Finance Calculator');
});

test('turning on reduced motion mid-visit settles the page', async ({page}) => {
  await openMoving(page);
  await jump(page, 3000);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await expect(page.locator('html')).not.toHaveClass(/\b(motion|gl|still)\b/);
  await expect(page.locator('.journey-track')).toHaveCSS('transform', 'none');
  await expect(page.locator('.about-photo img:visible')).toHaveCSS('opacity', '1');
  await expect(page.locator('.finale .stage-copy')).toHaveCSS('opacity', '1');
  await audit(page);
});
