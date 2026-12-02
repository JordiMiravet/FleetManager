import { isUserNotFoundError } from './firebase-errors';

describe('isUserNotFoundError', () => {
  it.each(['auth/user-not-found', 'auth/invalid-email'])(
    'recognizes the code "%s"',
    (code) => {
      expect(isUserNotFoundError({ code })).toBe(true);
    },
  );

  it.each<[string, unknown]>([
    ['another Firebase code', { code: 'auth/internal-error' }],
    ['a code that is not text', { code: 404 }],
    ['an error without code', new Error('failure')],
    ['null', null],
    ['undefined', undefined],
    ['a string', 'auth/user-not-found'],
  ])('rejects %s', (_label, error) => {
    expect(isUserNotFoundError(error)).toBe(false);
  });
});
