import { useContext } from 'react'
import { ThemeContext } from '@/context/theme-context'

export function useTheme() {
  const context = useContext(ThemeContext)

  if (context === null) {
    throw new Error('useTheme must be used inside a ThemeProvider')
  }

  return context
}
