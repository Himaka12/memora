export const AUTH_CALLBACK_PATH = '/auth/callback'

const AUTH_ROUTES = new Set(['/login', '/register', AUTH_CALLBACK_PATH])

export function getSafeRedirectPath(state: unknown): string {
  if (
    typeof state !== 'object' ||
    state === null ||
    !('from' in state)
  ) {
    return '/'
  }

  const from = (state as { from?: unknown }).from

  if (typeof from !== 'string' || !from.startsWith('/')) {
    return '/'
  }

  try {
    const destination = new URL(from, window.location.origin)

    if (
      destination.origin !== window.location.origin ||
      AUTH_ROUTES.has(destination.pathname)
    ) {
      return '/'
    }

    return `${destination.pathname}${destination.search}${destination.hash}`
  } catch {
    return '/'
  }
}
