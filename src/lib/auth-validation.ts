const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const MIN_PASSWORD_LENGTH = 6

export function getEmailError(value: string): string | undefined {
  const email = value.trim()

  if (!email) {
    return 'Enter your email address.'
  }

  if (!EMAIL_PATTERN.test(email)) {
    return 'Enter a valid email address.'
  }

  return undefined
}

export function getLoginPasswordError(value: string): string | undefined {
  if (!value) {
    return 'Enter your password.'
  }

  return undefined
}

export function getNewPasswordError(value: string): string | undefined {
  if (!value) {
    return 'Choose a password.'
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  return undefined
}
