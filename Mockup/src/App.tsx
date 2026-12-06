/** เส้นทางของแอป (react-router) — ฉบับย่อ เหลือเฉพาะหน้าหลัก */
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MockBar } from './components/MockBar';
import { Icon } from './components/Icon';
import { AppShell } from './layouts/AppShell';
import { ModalHost } from './modals/ModalHost';
import { useApp } from './store';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import OrderList from './pages/sales/OrderList';
import OrderDetail from './pages/sales/OrderDetail';
import TaxInvoice from './pages/sales/TaxInvoice';
import Products from './pages/stock/Products';
import Members from './pages/admin/Members';
import SalesReport from './pages/reports/SalesReport';
import StockReport from './pages/reports/StockReport';
import StockMovement from './pages/reports/StockMovement';

function Toasts() {
  const { toasts } = useApp();
  return <div id="toast" aria-live="polite">{toasts.slice(-3).map((t) => <div key={t.id} className="toast"><Icon n={t.err ? 'alert' : 'check'} /><span>{t.msg}</span></div>)}</div>;
}

const PAGES = [
  ['/dashboard', <Dashboard />], ['/orders', <OrderList />], ['/orders/:id', <OrderDetail />],
  ['/docs/:no', <TaxInvoice />], ['/products', <Products />], ['/users', <Members />],
  ['/reports/sales', <SalesReport />], ['/reports/stock', <StockReport />], ['/reports/movement', <StockMovement />],
] as const;

export default function App() {
  return (
    <HashRouter>
      <MockBar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AppShell />}>
          {PAGES.map(([p, el]) => <Route key={p} path={p} element={el} />)}
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ModalHost />
      <Toasts />
    </HashRouter>
  );
}
