import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ThemeContext,
  type Theme,
  type ThemeContextValue,
} from '@/context/theme-context'

const THEME_STORAGE_KEY = 'memora-theme'
const LIGHT_THEME_COLOR = '#faf8f4'
const DARK_THEME_COLOR = '#000000'
const THEME_TRANSITION_CLASS = 'theme-changing'
const THEME_TRANSITION_MS = 360

function getInitialTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

type ThemeProviderProps = {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)
  const transitionTimeoutRef = useRef<number | null>(null)

  const startThemeTransition = useCallback(() => {
    const root = document.documentElement
    root.classList.add(THEME_TRANSITION_CLASS)

    if (transitionTimeoutRef.current !== null) {
      window.clearTimeout(transitionTimeoutRef.current)
    }

    transitionTimeoutRef.current = window.setTimeout(() => {
      root.classList.remove(THEME_TRANSITION_CLASS)
      transitionTimeoutRef.current = null
    }, THEME_TRANSITION_MS + 60)
  }, [])

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current !== null) {
        window.clearTimeout(transitionTimeoutRef.current)
      }

      document.documentElement.classList.remove(THEME_TRANSITION_CLASS)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // A blocked storage area should not stop the theme from changing.
    }

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        'content',
        theme === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR,
      )
  }, [theme])

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      if (nextTheme === theme) {
        return
      }

      startThemeTransition()
      setThemeState(nextTheme)
    },
    [startThemeTransition, theme],
  )

  const toggleTheme = useCallback(() => {
    startThemeTransition()
    setThemeState((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [startThemeTransition])

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  )

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}
