import { defineConfig, devices } from '@playwright/test';
import type { User } from './tests/support/fixtures';

export default defineConfig<{ user: User }>({
  testDir: './tests',
  fullyParallel: true,

  // Sauce Demo is a shared public site and slows down when many browsers use
  // it at once. Timeouts then look like failures, so stay gentle with it.
  workers: 4,
  timeout: 60_000,
  // performance_glitch_user's pages take 4-5 seconds to load (#24), so every
  // check may wait up to 10 seconds.
  expect: { timeout: 10_000 },
  retries: 0,

  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    // The site marks its elements with data-test="...", so
    // page.getByTestId('username') finds <input data-test="username">.
    testIdAttribute: 'data-test',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  // Every test runs once for each browser and test user below. Run one of
  // them with, for example: npx playwright test --project="edge error_user"
  projects: [
    // standard_user, the normal customer
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge', user: 'standard_user' } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], user: 'standard_user' } },

    // The test users that are broken on purpose
    { name: 'edge problem_user', use: { ...devices['Desktop Edge'], channel: 'msedge', user: 'problem_user' } },
    { name: 'firefox problem_user', use: { ...devices['Desktop Firefox'], user: 'problem_user' } },
    { name: 'edge error_user', use: { ...devices['Desktop Edge'], channel: 'msedge', user: 'error_user' } },
    { name: 'firefox error_user', use: { ...devices['Desktop Firefox'], user: 'error_user' } },
    { name: 'edge performance_glitch_user', use: { ...devices['Desktop Edge'], channel: 'msedge', user: 'performance_glitch_user' } },
    { name: 'firefox performance_glitch_user', use: { ...devices['Desktop Firefox'], user: 'performance_glitch_user' } },
    { name: 'edge visual_user', use: { ...devices['Desktop Edge'], channel: 'msedge', user: 'visual_user' } },
    { name: 'firefox visual_user', use: { ...devices['Desktop Firefox'], user: 'visual_user' } },
  ],
});
