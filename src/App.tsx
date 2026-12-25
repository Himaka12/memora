import { createBrowserRouter, RouterProvider } from 'react-router'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AppShell } from '@/components/layout/AppShell'
import { AuthProvider } from '@/context/AuthProvider'
import { ThemeProvider } from '@/context/ThemeProvider'
import { AddMemoryPage } from '@/pages/AddMemoryPage'
import { AuthCallbackPage } from '@/pages/AuthCallbackPage'
import { CollectionDetailPage } from '@/pages/CollectionDetailPage'
import { CollectionsPage } from '@/pages/CollectionsPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { LibraryPage } from '@/pages/LibraryPage'
import { LoginPage } from '@/pages/LoginPage'
import { MemoryDetailPage } from '@/pages/MemoryDetailPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/auth/callback', element: <AuthCallbackPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppShell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'library', element: <LibraryPage /> },
          { path: 'collections', element: <CollectionsPage /> },
          { path: 'collections/:collectionId', element: <CollectionDetailPage /> },
          { path: 'add', element: <AddMemoryPage /> },
          { path: 'memories/:memoryId', element: <MemoryDetailPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
