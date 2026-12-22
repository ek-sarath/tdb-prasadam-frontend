import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { ItemsPage } from './pages/ItemsPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ItemsPage />} />
      </Route>
    </Routes>
  )
}
