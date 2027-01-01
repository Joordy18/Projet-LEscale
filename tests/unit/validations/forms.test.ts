import { describe, expect, it } from 'vitest';
import { passwordChangeSchema } from '@/lib/validations/forms';

const change = (newPassword: string) =>
  passwordChangeSchema.safeParse({
    currentPassword: 'ancien',
    newPassword,
    confirmation: newPassword,
  }).success;

describe('passwordChangeSchema', () => {
  it('accepte un mot de passe de 12 caractères', () => {
    expect(change('Abcdefgh1234')).toBe(true);
  });

  it('refuse un mot de passe trop court ou fait uniquement d’espaces', () => {
    expect(change('court')).toBe(false);
    expect(change(' '.repeat(12))).toBe(false);
  });
});
