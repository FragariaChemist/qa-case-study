import { test as base } from '@playwright/test';

/** The Sauce Demo test users the suite runs as (see playwright.config.ts). */
export const USERS = ['standard_user', 'problem_user', 'error_user', 'performance_glitch_user', 'visual_user'] as const;
export type User = (typeof USERS)[number];

/**
 * `user` is the account the test logs in as. Each Playwright project sets it,
 * so the same tests run once per user.
 */
export const test = base.extend<{ user: User }>({
  user: ['standard_user', { option: true }],
});

export { expect } from '@playwright/test';

