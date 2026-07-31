import { describe, it, expect } from 'vitest';
import { validateAccess } from './AccessPage';

describe('validateAccess', () => {
  it('accepts a valid signup', () => {
    expect(validateAccess('signup', { name: 'Jane', email: 'jane@bhep.com', password: 'password123' })).toEqual({});
  });

  it('requires name only on signup', () => {
    expect(validateAccess('signup', { name: '', email: 'a@b.co', password: 'password1' }).name).toBeTruthy();
    expect(validateAccess('login', { name: '', email: 'a@b.co', password: 'password1' }).name).toBeUndefined();
  });

  it('rejects bad email and short password', () => {
    const errors = validateAccess('login', { name: '', email: 'nope', password: 'short' });
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
  });
});
