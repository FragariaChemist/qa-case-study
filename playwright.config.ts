import { defineConfig, devices } from '@playwright/test';
import { USERS, type User } from './tests/support/fixtures';

const name = (browser: string, user: User) => (user === 'standard_user' ? browser : `${browser} ${user}`);

export default defineConfig<{ user: User }>({
  testDir: './tests',
  fullyParallel: true,
  // Sauce Demo is a shared public site and slows down under many browsers at
  // once. Timeouts then look like failures, so stay gentle with it.
  workers: 4,
  timeout: 60_000,
  // performance_glitch_user's pages take 4-5 seconds to load (#24).
  expect: { timeout: 10_000 },
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  // One project per browser and test user. The standard_user projects keep
  // the plain browser name, so `--project=edge` still runs the main suite.
  projects: USERS.flatMap((user) => [
    { name: name('edge', user), use: { ...devices['Desktop Edge'], channel: 'msedge', user } },
    { name: name('firefox', user), use: { ...devices['Desktop Firefox'], user } },
  ]),
});
