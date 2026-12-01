import { describe, it, expect, afterEach } from 'vitest';
import { prisma } from '../src/config/db.js';
import { getEffectiveAdmin2faPolicy } from '../src/services/admin2faPolicyService.js';
import { checkMigrations } from '../scripts/check_migrations.js';

describe('Fresh production database Admin 2FA default & migration safety', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalPolicyEnv = process.env.ADMIN_2FA_POLICY;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
    if (originalPolicyEnv === undefined) {
      delete process.env.ADMIN_2FA_POLICY;
    } else {
      process.env.ADMIN_2FA_POLICY = originalPolicyEnv;
    }
  });

  it('has no BOMs or forward table references in prisma/migrations', () => {
    const result = checkMigrations();
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.checkedCount).toBeGreaterThan(0);
  });

  it('fresh database has no admin_2fa_policy=OFF row and defaults to REQUIRED in production', async () => {
    const row = await prisma.systemSetting.findUnique({
      where: { key: 'admin_2fa_policy' },
    });
    expect(row?.value).not.toBe('OFF');

    process.env.NODE_ENV = 'production';
    process.env.ADMIN_2FA_POLICY = 'OFF';
    const prodEffective = await getEffectiveAdmin2faPolicy();
    expect(prodEffective.policy).toBe('REQUIRED');
    expect(prodEffective.isProduction).toBe(true);

    process.env.NODE_ENV = 'development';
    delete process.env.ADMIN_2FA_POLICY;
    const devEffective = await getEffectiveAdmin2faPolicy();
    expect(devEffective.policy).toBe('OFF');
    expect(devEffective.isProduction).toBe(false);
  });
});
