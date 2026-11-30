import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Open the application and dismiss the fullscreen prompt.
async function open(page) {
  await page.goto('/');

  const prompt = page.locator('#fullscreen-prompt');

  if (await prompt.isVisible()) {
    await prompt.evaluate((el) => el.close());
  }
}

// Select an option from a custom dropdown.
async function choose(page, id, value) {
  await page.locator(`#${id}-trigger`).click();

  await page.locator(`#${id}-choices [data-value="${value}"]`).click();
}

// TEST 1: Production shell, themes and dropdown stability.
test('production shell, themes and stable gameplay dropdown', async ({ page }) => {
  const errors = [];

  page.on('pageerror', (error) => {
    errors.push(error.message);
  });

  // Reduce animation-related measurement differences.
  await page.emulateMedia({ reducedMotion: 'reduce' });

  await open(page);

  // Verify dark mode.
  await page.locator('#settings-btn').click();
  await page.locator('[data-theme-choice="dark"]').click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  // Verify light mode.
  await page.locator('[data-theme-choice="light"]').click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.locator('#close-settings-btn').click();

  // Open the match setup screen.
  await page.locator('#home-play-btn').click();

  await expect(page.locator('body')).toHaveAttribute('data-screen', 'setup');

  // Open Gameplay Options.
  await page.locator('#gameplay-options-btn').click();

  const modal = page.locator('#gameplay-options-dialog');
  const trigger = page.locator('#word-category-trigger');
  const choices = page.locator('#word-category-choices');

  await expect(modal).toBeVisible();

  // Wait for the fonts to finish loading.
  await page.evaluate(() => globalThis.document.fonts.ready);

  // Wait for the dropdown trigger to become stable.
  await trigger.click({ trial: true });

  // Record the original modal dimensions.
  const before = await modal.boundingBox();

  expect(before).not.toBeNull();

  // Open the category dropdown.
  await trigger.click();

  await expect(choices).toBeVisible();

  // Verify that the dropdown does not resize the modal.
  await expect
    .poll(
      async () => {
        const after = await modal.boundingBox();

        if (!before || !after) {
          return Infinity;
        }

        return Math.abs(before.height - after.height);
      },
      {
        message: 'Opening a dropdown must not resize the modal',
        timeout: 5000,
      },
    )
    .toBeLessThan(2);

  // Escape should close the dropdown, not the modal.
  await page.keyboard.press('Escape');

  await expect(modal).toBeVisible();
  await expect(choices).toBeHidden();

  // Configure tournament gameplay.
  await choose(page, 'match-type', 'tournament');
  await choose(page, 'tournament-rounds', '2');
  await choose(page, 'word-category', 'animals');
  await choose(page, 'word-difficulty', 'random');

  await page.locator('.options-apply').click();

  await expect(page.locator('#gameplay-options-summary')).toContainText('Tournament');

  // Verify that no uncaught JavaScript errors occurred.
  expect(errors).toEqual([]);
});

// TEST 2: Home and Settings accessibility audit.
test('accessibility audit on home and settings (reports findings)', async ({ page }, info) => {
  await open(page);

  for (const screen of ['home', 'settings']) {
    if (screen === 'settings') {
      await page.locator('#settings-btn').click();
    }

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();

    // Attach all accessibility findings to the test report.
    await info.attach(`axe-${screen}`, {
      body: JSON.stringify(results.violations, null, 2),
      contentType: 'application/json',
    });

    // Fail the test if critical accessibility violations exist.
    expect
      .soft(results.violations.filter((v) => v.impact === 'critical').map((v) => v.id))
      .toEqual([]);
  }
});

// TEST 3: Offline PWA functionality.
test('offline reload after service worker has cached production resources', async ({
  page,
  context,
}) => {
  await open(page);

  // Wait for service worker registration.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  // Wait until the service worker controls the application.
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);

  // Simulate losing the internet connection.
  await context.setOffline(true);

  try {
    await page.reload();

    await expect(page.locator('#home-play-btn')).toBeVisible();
  } finally {
    // Restore the connection even if the test fails.
    await context.setOffline(false);
  }
});

// TEST 4: Complete two-team, two-round tournament.
test('two-team and two-round tournament through visible controls', async ({ page }, info) => {
  test.skip(
    info.project.name === 'mobile',
    'Desktop full-match regression; mobile covers setup and options.',
  );

  test.setTimeout(120000);

  await open(page);

  // Open match setup.
  await page.locator('#home-play-btn').click();
  await page.locator('#gameplay-options-btn').click();

  // Configure a two-round tournament.
  await choose(page, 'match-type', 'tournament');
  await choose(page, 'tournament-rounds', '2');

  await page.locator('#rotate-roles').check();
  await page.locator('.options-apply').click();

  // Create the second team and start the tournament.
  await page.locator('#add-team-btn').click();
  await page.locator('#start-tournament-btn').click();

  // Wait for the team draw.
  await expect(page.locator('#draw-continue')).toBeEnabled({
    timeout: 20000,
  });

  await page.locator('#draw-continue').click();

  // Complete both rounds.
  for (let round = 1; round <= 2; round++) {
    for (let team = 0; team < 2; team++) {
      // Draw player roles during the first round.
      if (round === 1) {
        await page.locator('#roll-roles-btn').click();
      }

      await expect(page.locator('#start-round-btn')).toBeVisible();

      await page.locator('#start-round-btn').click();

      // Verify that the letter rack is display-only.
      await expect(page.locator('#letter-rack button:disabled')).toHaveCount(10);

      // Pass the first word.
      await page.locator('#btn-pass').click();

      // Complete all ten words.
      for (let i = 0; i < 10; i++) {
        await page.locator('#btn-correct').click();
      }

      // Verify the team's score.
      await expect(page.locator('#turn-score-val')).toHaveText('10 / 10');

      await page.locator('#next-step-btn').click();
    }

    // Proceed to the second round.
    if (round === 1) {
      await expect(page.locator('#next-tournament-round-btn')).toHaveText(/Next Round/i);

      await page.locator('#next-tournament-round-btn').click();
    }
  }

  // Verify the final tournament standings.
  await expect(page.locator('#host-standings-label')).toHaveText(/tournament final standings/i);

  await expect(page.locator('#leaderboard-list .round-scores')).toHaveCount(2);
});

// TEST 5: Production security headers and spectator redirect.
test('production preview sends security headers and legacy redirect runs', async ({ page }) => {
  const response = await page.goto('/spectator.html');

  expect(response).not.toBeNull();

  // Verify Content Security Policy.
  expect(response.headers()['content-security-policy']).toContain("object-src 'none'");

  // Verify MIME type protection.
  expect(response.headers()['x-content-type-options']).toBe('nosniff');

  // Verify that the legacy spectator URL redirects correctly.
  await expect(page.locator('body')).toHaveAttribute('data-screen', 'spectator');
});
