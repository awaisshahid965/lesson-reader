import { Navigate, RouterProvider, createHashRouter } from 'react-router'
import { DocProvider, useDoc } from './lessons/doc'
import { LessonRoute } from './reader/LessonRoute'
import { savedPathFor } from './reader/saved'
import { SettingsPage } from './settings/SettingsPage'
import { SettingsProvider } from './settings/context'
import { DropZone } from './shell/DropZone'
import { Shell } from './shell/Shell'

function Home() {
  const { doc } = useDoc()
  if (doc) return <Navigate replace to={savedPathFor(doc.slug)} />
  return <DropZone />
}

// A data router, so the settings screen can ask before leaving with unsaved changes.
const router = createHashRouter([
  { path: '/settings', element: <SettingsPage /> },
  {
    element: <Shell />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/:screen/:card?', element: <LessonRoute /> },
      { path: '*', element: <Navigate replace to="/" /> },
    ],
  },
])

export function App() {
  return (
    <SettingsProvider>
      <DocProvider>
        <RouterProvider router={router} />
      </DocProvider>
    </SettingsProvider>
  )
}
