const USER_NOT_FOUND_CODES = ['auth/user-not-found', 'auth/invalid-email'];

export function isUserNotFoundError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;

  return typeof code === 'string' && USER_NOT_FOUND_CODES.includes(code);
}
