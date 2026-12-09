import { getApiErrorMessage } from './api-error-message';

const FALLBACK = 'Something went wrong';

const errorWith = (message: unknown) => ({ status: 400, error: { message } });

describe('getApiErrorMessage', () => {

  describe('with a message', () => {

    it('should return the message of the backend', () => {
      expect(getApiErrorMessage(errorWith('User not found with this email'), FALLBACK))
        .toBe('User not found with this email');
    });

    it('should join the messages when the backend returns a list', () => {
      expect(getApiErrorMessage(errorWith(['email must be an email', 'email is too long']), FALLBACK))
        .toBe('email must be an email. email is too long');
    });

    it('should ignore the items of the list that are not text', () => {
      expect(getApiErrorMessage(errorWith(['email must be an email', 42, '   ']), FALLBACK))
        .toBe('email must be an email');
    });

  });

  describe('without a usable message', () => {

    const cases: [string, unknown][] = [
      ['an empty message', errorWith('')],
      ['a message with only spaces', errorWith('   ')],
      ['an empty list', errorWith([])],
      ['a list without text', errorWith([1, null])],
      ['a message that is not text', errorWith(42)],
      ['a response without message', { status: 500, error: {} }],
      ['a response without body', { status: 0 }],
      ['a body that is not an object', { status: 500, error: 'boom' }],
      ['null', null],
      ['undefined', undefined],
      ['a string', 'boom'],
    ];

    cases.forEach(([label, error]) => {
      it(`should return the fallback for ${label}`, () => {
        expect(getApiErrorMessage(error, FALLBACK)).toBe(FALLBACK);
      });
    });

  });

});
