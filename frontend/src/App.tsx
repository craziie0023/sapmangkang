/** แอปจริง: session + react-router + โครงหน้า (AppShell) + หน้าสินค้าและสต็อก */
import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { logout, type AuthUser } from './api';
import Login from './Login';
import AppShell from './components/AppShell';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Warehouse from './pages/stock/Warehouse';
import BizDocList from './pages/biz/BizDocList';
import BizDocDetail from './pages/biz/BizDocDetail';
import BizDocPrint from './pages/biz/BizDocPrint';
import Delivery from './pages/delivery/Delivery';
import Customers from './pages/customers/Customers';
import Members from './pages/admin/Members';
import TaxInvoice from './pages/docs/TaxInvoice';
import ReportsHub from './pages/reports/ReportsHub';
import SalesReport from './pages/reports/SalesReport';
import SalesCompare from './pages/reports/SalesCompare';
import StockReport from './pages/reports/StockReport';
import StockMovement from './pages/reports/StockMovement';
import LowStock from './pages/reports/LowStock';
import PendingPayments from './pages/reports/PendingPayments';
import Soon from './pages/Soon';
import { clearSession, loadSession, saveSession } from './session';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(() => loadSession());

  const onLogin = (u: AuthUser) => { saveSession(u); setUser(u); };
  const onLogout = () => { logout(); clearSession(); setUser(null); };

  return (
    <HashRouter>
      <Routes>
        {!user ? (
          <>
            <Route path="/login" element={<Login onSuccess={onLogin} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        ) : (
          <Route element={<AppShell user={user} onLogout={onLogout} />}>
            <Route path="/dashboard" element={<Dashboard user={user} />} />
            <Route path="/biz" element={<BizDocList user={user} />} />
            <Route path="/biz/paper/:paperNo" element={<BizDocPrint />} />
            <Route path="/biz/:no" element={<BizDocDetail user={user} />} />
            <Route path="/customers" element={<Customers user={user} />} />
            <Route path="/docs/:no" element={<TaxInvoice />} />
            <Route path="/products" element={<Products user={user} />} />
            <Route path="/stock" element={<Warehouse user={user} />} />
            <Route path="/delivery" element={<Delivery user={user} />} />
            <Route path="/reports" element={<ReportsHub user={user} />} />
            <Route path="/reports/sales" element={<SalesReport />} />
            <Route path="/reports/compare" element={<SalesCompare />} />
            <Route path="/reports/stock" element={<StockReport />} />
            <Route path="/reports/movement" element={<StockMovement />} />
            <Route path="/reports/low" element={<LowStock />} />
            <Route path="/reports/pending" element={<PendingPayments />} />
            <Route path="/users" element={<Members user={user} />} />
            <Route path="/soon" element={<Soon />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        )}
      </Routes>
    </HashRouter>
  );
}
