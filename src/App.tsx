import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { CartPage } from './pages/CartPage'
import { ConfirmationPage } from './pages/ConfirmationPage'
import { ItemsPage } from './pages/ItemsPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ItemsPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
      </Route>
    </Routes>
  )
}
