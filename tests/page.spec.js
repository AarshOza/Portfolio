import { expect, test } from '@playwright/test';

const EMAIL_API = '**/api.emailjs.com/**';
const PROJECTS = {
  comic: 'ComicVerse', teaser: 'TEASERBOX', nexus: 'NEXUS', soft: 'Softspoken', humkeep: 'Humkeep', india: 'India Political Dashboard',
  covid: 'COVID-19 Dashboard', rnnews: 'RN News', anime: 'Anime Blog', connect: 'Connect4U', admin: 'Admin Panel',
};

// Never let a test send a real email or open a real site.
test.beforeEach(async ({ context, baseURL }) => {
  await context.route((url) => url.origin !== baseURL, (route) =>
    route.fulfill({ status: 200, body: 'OK', headers: { 'access-control-allow-origin': '*' } }));
});

for (const [width, colorTheme] of [[1280, 'dark'], [390, 'light']]) {
  for (const [path, heading] of [
    ['/', 'Aarsh Oza'],
    ['/no-such-page', 'Page not found'],
    ['/projects/no-such-project', 'Page not found'],
    ['/projects/constructor', 'Page not found'],
    ...Object.entries(PROJECTS).map(([key, name]) => [`/projects/${key}`, name]),
  ]) {
    test(`${path} opens directly at ${width}px, ${colorTheme}, without errors`, async ({ page }) => {
      const problems = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      await page.addInitScript((value) => localStorage.setItem('theme', value), colorTheme);
      await page.setViewportSize({ width, height: 850 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorTheme);
      await page.locator('img').evaluateAll((all) => all.forEach((img) => { img.loading = 'eager'; }));
      await expect.poll(() => page.locator('img').evaluateAll((all) => all.filter((img) => !img.naturalWidth).length)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      expect(problems).toEqual([]);
    });
  }
}

test('home links to every project', async ({ page }) => {
  await page.goto('/');
  for (const key of Object.keys(PROJECTS)) {
    await expect(page.locator(`.tile[href="/projects/${key}"]`)).toHaveCount(1);
  }
});

for (const id of ['about', 'contact']) {
  test(`the old /${id} address still leads to that section`, async ({ page }) => {
    await page.goto(`/${id}`);
    await expect(page).toHaveURL(new RegExp(`/#${id}$`));
    await expect(page.locator(`#${id}`).getByRole('heading')).toBeInViewport();
  });
}

test('the menu scrolls to a section and marks it, also from a project page', async ({ page }) => {
  await page.goto('/projects/nexus');
  const about = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' });
  await about.click();
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.locator('#about').getByRole('heading')).toBeInViewport();
  await expect(about).toHaveAttribute('aria-current', 'true');
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page.locator('#contact').getByRole('heading')).toBeInViewport();
  await expect(about).not.toHaveAttribute('aria-current');
});

test('the phone menu opens, moves to a section and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('navigation', { name: 'Menu' });
  await menu.getByRole('link', { name: 'About' }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator('#about').getByRole('heading')).toBeInViewport();
});

for (const [how, leave] of [
  ['the Back button', (page) => page.getByRole('button', { name: 'Back to projects' }).click()],
  ['browser Back', (page) => page.goBack()],
  ['Escape', (page) => page.keyboard.press('Escape')],
]) {
  test(`${how} returns from a project to the same place`, async ({ page }) => {
    await page.goto('/');
    const tile = page.locator('.tile[href="/projects/rnnews"]');
    await tile.scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => scrollY);
    expect(before).toBeGreaterThan(500);
    await tile.click();
    await expect(page).toHaveURL(/\/projects\/rnnews$/);
    await expect(page).toHaveTitle('RN News | Aarsh Oza');
    await expect(page.getByRole('button', { name: 'Back to projects' })).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await leave(page);
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle("Aarsh Oza's Portfolio");
    await expect(tile).toBeFocused();
    await expect.poll(() => page.evaluate((y) => Math.abs(scrollY - y), before)).toBeLessThan(3);
  });
}

test('Back skips the projects visited in between', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'See Nexus' }).click();
  await page.locator('.next .tile').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Softspoken');
  await page.getByRole('button', { name: 'Back to projects' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aarsh Oza');
  await expect(page.getByRole('link', { name: 'See Nexus' })).toBeFocused();
});

test('Back leads home when a project was opened directly', async ({ page }) => {
  await page.goto('/projects/covid');
  await page.getByRole('button', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aarsh Oza');
});

test('a project that is online opens in a new tab; one that is not has no link', async ({ page, context }) => {
  await page.goto('/projects/connect');
  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: 'Visit the site' }).click(),
  ]);
  expect(tab.url()).toBe('https://connect4-u.vercel.app/');
  await page.goto('/projects/soft');
  await expect(page.getByRole('link', { name: 'Visit the site' })).toHaveCount(0);
});

test('the light theme is remembered', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Use light mode' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Use dark mode' })).toBeVisible();
});

test('the shelf buttons switch off at either end', async ({ page }) => {
  await page.goto('/');
  const back = page.getByRole('button', { name: 'Previous projects' });
  const forward = page.getByRole('button', { name: 'More projects' });
  await expect(back).toBeDisabled();
  for (const button of [forward, back]) {
    await expect(async () => {
      if (await button.isEnabled()) await button.click();
      await expect(button).toBeDisabled({ timeout: 800 });
    }).toPass();
  }
});

test('with reduced motion the wall stands still and nothing slides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const moving = await page.evaluate(() => document.getAnimations()
    .filter((a) => a.effect.getKeyframes().some((k) => k.transform && k.transform !== 'none')).length);
  expect(moving).toBe(0);
  await page.locator('.tiles .tile').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ComicVerse');
});

async function submit(page, name, email, message) {
  await page.getByLabel('Full name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Message').fill(message);
  await page.getByRole('button', { name: 'Send message' }).click();
}

const HELLO = ['Ada', 'ada@example.com', 'Hello & hi?\nSecond line'];

for (const [what, values, label, error] of [
  ['a blank name', ['  ', 'ada@example.com', 'Hi'], 'Full name', "Add your name so I know who's writing."],
  ['a blank email', ['Ada', '', 'Hi'], 'Email', 'Add your email so I can reply.'],
  ['an incomplete email', ['Ada', 'ada@gmail', 'Hi'], 'Email', 'That email looks incomplete.'],
  ['a blank message', ['Ada', 'ada@example.com', '   '], 'Message', 'Write a short message first.'],
]) {
  test(`${what} shows an error, takes the focus and sends nothing`, async ({ page }) => {
    let sent = 0;
    page.on('request', (r) => r.url().includes('emailjs.com') && sent++);
    await page.goto('/#contact');
    await submit(page, ...values);
    await expect(page.getByText(error)).toBeVisible();
    await expect(page.getByLabel(label)).toBeFocused();
    await expect(page.getByLabel(label)).toHaveAttribute('aria-invalid', 'true');
    await page.waitForTimeout(300);
    expect(sent).toBe(0);
    await page.getByLabel(label).fill('ada@example.com');
    await expect(page.getByText(error)).toBeHidden();
  });
}

test('Send works in one click even when the field before it is wrong', async ({ page }) => {
  await page.goto('/#contact');
  await page.getByLabel('Email').fill('ada@');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByLabel('Full name')).toBeFocused();
});

test('a valid message is sent once, confirmed and cleared', async ({ page }) => {
  const bodies = [];
  await page.route(EMAIL_API, async (route) => {
    bodies.push(route.request().postDataJSON());
    await new Promise((done) => setTimeout(done, 400));
    await route.fulfill({ status: 200, body: 'OK', headers: { 'access-control-allow-origin': '*' } });
  });
  await page.goto('/#contact');
  await submit(page, ...HELLO);
  await page.getByRole('button', { name: 'Sending…' }).click({ force: true });
  await page.getByLabel('Full name').press('Enter');
  await expect(page.getByText('Thanks, Ada. Your message has been sent.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toHaveValue('');
  await expect(page.getByLabel('Message')).toHaveValue('');
  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({
    service_id: 'service_vm0usri',
    template_id: 'template_p04jl94',
    template_params: { name: 'Ada', from_name: 'ada@example.com', message: HELLO[2] },
  });
});

test('a failed send keeps the message, offers email, and can be tried again', async ({ page }) => {
  let status = 500;
  await page.route(EMAIL_API, (route) => route.fulfill({ status, body: 'no', headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/#contact');
  await submit(page, ...HELLO);
  await expect(page.getByRole('alert')).toContainText("Your message couldn't be sent.");
  await expect(page.getByLabel('Message')).toHaveValue(HELLO[2]);
  const mail = new URL(await page.getByRole('link', { name: 'Email it instead' }).getAttribute('href'));
  expect(mail.pathname).toBe('aarsh@aarshoza.me');
  expect(mail.searchParams.get('subject')).toBe('Message from Ada');
  expect(mail.searchParams.get('body')).toBe(HELLO[2]);

  status = 200;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Thanks, Ada. Your message has been sent.')).toBeVisible();
  await expect(page.getByRole('alert')).toBeEmpty();
});

test('sending while offline says so and keeps the message', async ({ page, context }) => {
  await page.goto('/#contact');
  await page.route(EMAIL_API, (route) => route.abort('internetdisconnected'));
  await context.setOffline(true);
  await submit(page, ...HELLO);
  await expect(page.getByRole('alert')).toContainText("You're offline, so your message wasn't sent.");
  await expect(page.getByRole('link', { name: 'Email it instead' })).toHaveCount(0);
  await expect(page.getByLabel('Message')).toHaveValue(HELLO[2]);
});

test('Back returns to the same place along the shelf', async ({ page }) => {
  await page.goto('/');
  const tile = page.locator('#tile-admin');
  await tile.scrollIntoViewIfNeeded();
  await tile.click();
  await page.getByRole('button', { name: 'Back to projects' }).click();
  await expect(tile).toBeFocused();
  await expect(tile).toBeInViewport({ ratio: 0.9 });
});

test('Back leads home after moving on from a project opened directly', async ({ page }) => {
  await page.goto('/projects/covid');
  await page.locator('.next .tile').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('RN News');
  await page.getByRole('button', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('pressing Escape twice does not leave the site', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tile-comic').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ComicVerse');
  await page.evaluate(() => {
    for (const repeat of [false, false, true]) dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', repeat }));
  });
  await page.waitForTimeout(500);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aarsh Oza');
});

for (const [width, height] of [[1280, 633], [900, 600], [390, 600]]) {
  test(`every project page shows its buttons in full at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const key of Object.keys(PROJECTS)) {
      await page.goto(`/projects/${key}`);
      const room = await page.evaluate(() => document.querySelector('.hero').getBoundingClientRect().bottom
        - document.querySelector('.hero .btns').getBoundingClientRect().bottom);
      expect(room, key).toBeGreaterThan(0);
    }
  });
}

test('the focus is visible on the not-found page in the light theme', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto('/no-such-page');
  const link = page.getByRole('link', { name: 'Go to the home page' });
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(link).not.toHaveCSS('outline-color', 'rgb(255, 255, 255)');
});

test('"Email it instead" uses the message as it is now', async ({ page }) => {
  await page.route(EMAIL_API, (route) => route.abort());
  await page.goto('/#contact');
  await submit(page, 'Ada', 'ada@example.com', 'old');
  const link = page.getByRole('link', { name: 'Email it instead' });
  await expect(link).toHaveAttribute('href', /body=old$/);
  await page.getByLabel('Message').fill('new');
  await expect(link).toHaveAttribute('href', /body=new$/);
});

test('browser Back between sections leaves the focus alone', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tile-comic').click();
  await page.getByRole('button', { name: 'Back to projects' }).click();
  await expect(page.locator('#tile-comic')).toBeFocused();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/#about$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(200);
  await expect(page.locator('#tile-comic')).not.toBeFocused();
});

test('after a section link, Tab continues from that section', async ({ page, browserName }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact' }).press('Enter');
  await expect(page.locator('#contact')).toBeFocused();
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('#contact a').first()).toBeFocused();
});

test('every project page says how AI helped', async ({ page }) => {
  for (const key of Object.keys(PROJECTS)) {
    await page.goto(`/projects/${key}`);
    await expect(page.locator('.built dl > div').first(), key).toHaveText(/^AI help.+ with Claude Code$/);
  }
});
