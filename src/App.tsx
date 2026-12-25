import { createBrowserRouter, RouterProvider } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { MemoryProvider } from '@/context/MemoryProvider'
import { AddMemoryPage } from '@/pages/AddMemoryPage'
import { CollectionsPage } from '@/pages/CollectionsPage'
import { LibraryPage } from '@/pages/LibraryPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <LibraryPage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'add', element: <AddMemoryPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

function App() {
  return (
    <MemoryProvider>
      <RouterProvider router={router} />
    </MemoryProvider>
  )
}

export default App
