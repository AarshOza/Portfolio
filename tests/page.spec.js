import { expect, test } from '@playwright/test';

const EMAIL_API = '**/api.emailjs.com/**';

// Never let a test send a real email or open a real demo.
test.beforeEach(async ({ context, baseURL }) => {
  await context.route((url) => url.origin !== baseURL, (route) =>
    route.fulfill({ status: 200, body: 'OK', headers: { 'access-control-allow-origin': '*' } }));
});

for (const width of [1280, 390]) {
  for (const [path, heading] of [['/', 'Be Smart Not Just A WorkHorse'], ['/about', 'About Me'], ['/contact', "Let's Talk"]]) {
    test(`${path} opens directly at ${width}px without errors`, async ({ page }) => {
      const problems = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      await page.setViewportSize({ width, height: 850 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      for (const img of await page.locator('img').all()) {
        await expect.poll(() => img.evaluate((i) => i.naturalWidth)).toBeGreaterThan(0);
      }
      expect(problems).toEqual([]);
    });
  }
}

test('the phone menu opens and changes page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { name: 'About Me' })).toBeVisible();
});

// Clicks, then returns every tab that opened.
async function tabsAfter(page, locator) {
  const tabs = [];
  page.context().on('page', (tab) => tabs.push(tab));
  await locator.click();
  await page.waitForTimeout(500);
  return tabs.map((tab) => tab.url());
}

test('a project picture opens its demo once, and the gallery', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.g-card', { hasText: 'Connect4U' });
  expect(await tabsAfter(page, card.locator('img'))).toEqual(['http://connect4-u.aarshoza.me/']);
  await expect(page.getByRole('dialog', { name: 'Connect4U' })).toBeVisible();
});

test('a "here" link opens its demo once', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.g-card', { hasText: 'Connect4U' });
  expect(await tabsAfter(page, card.getByRole('link'))).toEqual(['http://connect4-u.aarshoza.me/']);
});

test('a project without a demo opens only the gallery, which wraps around and closes', async ({ page }) => {
  await page.goto('/');
  expect(await tabsAfter(page, page.locator('.g-card-image-app'))).toEqual([]);
  await expect(page.getByRole('dialog', { name: 'RN News' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('dialog', { name: 'Amazon Clone' })).toBeVisible();
  await page.getByRole('button', { name: 'Previous' }).click();
  await expect(page.getByRole('dialog', { name: 'RN News' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

async function submit(page, name, email, message) {
  await page.getByLabel('Full Name').fill(name);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Message').fill(message);
  await page.getByRole('button', { name: 'Send' }).click();
}

for (const [what, values, error] of [
  ['a blank name', ['  ', 'ada@example.com', 'Hi'], 'Please enter valid full name'],
  ['a name with numbers', ['R2D2', 'ada@example.com', 'Hi'], 'Please enter valid full name'],
  ['an incomplete email', ['Ada', 'ada@gmail', 'Hi'], 'Invalid email address'],
  ['a blank message', ['Ada', 'ada@example.com', '   '], 'Message is required'],
]) {
  test(`${what} shows an error and sends nothing`, async ({ page }) => {
    let sent = 0;
    page.on('request', (r) => r.url().includes('emailjs.com') && sent++);
    await page.goto('/contact');
    await submit(page, ...values);
    await expect(page.getByText(error)).toBeVisible();
    await page.waitForTimeout(300);
    expect(sent).toBe(0);
  });
}

test('a valid message is sent once, confirmed and cleared', async ({ page }) => {
  const bodies = [];
  page.on('request', (r) => r.method() === 'POST' && bodies.push(r.postDataJSON()));
  await page.goto('/contact');
  await submit(page, 'Ada', 'ada@example.com', 'Hello there');
  await expect(page.getByText('Email Sent')).toBeVisible();
  await expect(page.getByLabel('Full Name')).toHaveValue('');
  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({
    service_id: 'service_vm0usri',
    template_id: 'template_p04jl94',
    template_params: { name: 'Ada', from_name: 'ada@example.com', message: 'Hello there' },
  });
});

test('a failed send says so and keeps the message', async ({ page }) => {
  await page.route(EMAIL_API, (route) => route.fulfill({ status: 500, body: 'no', headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/contact');
  await submit(page, 'Ada', 'ada@example.com', 'Hello there');
  await expect(page.getByText('Email Not Sent')).toBeVisible();
  await expect(page.getByLabel('Message')).toHaveValue('Hello there');
  await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();
});
