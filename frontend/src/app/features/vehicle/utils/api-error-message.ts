export function getApiErrorMessage(error: unknown, fallback: string): string {
  const message = (error as { error?: { message?: unknown } } | null)?.error?.message;

  if (typeof message === 'string' && message.trim()) return message;

  if (Array.isArray(message)) {
    const texts = message.filter(
      (item): item is string => typeof item === 'string' && item.trim() !== ''
    );

    if (texts.length) return texts.join('. ');
  }

  return fallback;
}
