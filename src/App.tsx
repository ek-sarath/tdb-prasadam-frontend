import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { ItemsPage } from './pages/ItemsPage'
import { OrdersPage } from './pages/OrdersPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ItemsPage />} />
        <Route path="/orders" element={<OrdersPage />} />
      </Route>
    </Routes>
  )
}
