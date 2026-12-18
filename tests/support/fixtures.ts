import { test as base } from '@playwright/test';

/** The Sauce Demo test users the suite logs in as. */
export type User = 'standard_user' | 'problem_user' | 'error_user' | 'performance_glitch_user' | 'visual_user';

/**
 * Playwright's `test`, plus one extra setting: `user`, the account the test
 * logs in as. Each project in playwright.config.ts sets it, which is how the
 * same tests run once per user. A test reads it like `page`:
 *
 *   test('...', async ({ page, user }) => { await login(page, user); });
 */
export const test = base.extend<{ user: User }>({
  user: ['standard_user', { option: true }],
});

export { expect } from '@playwright/test';
