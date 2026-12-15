import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Residences from './pages/Residences.jsx';
import Tour from './pages/Tour.jsx';
import Residence from './pages/Residence.jsx';
import ViewingPage from './pages/ViewingPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Account from './pages/Account.jsx';
import NotFound from './pages/NotFound.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import AdminResidences from './pages/admin/Residences.jsx';
import AdminViewings from './pages/admin/Viewings.jsx';
import AdminLeads from './pages/admin/Leads.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import { useAuth } from './context/AuthContext.jsx';

function RequireAuth({ admin, children }) {
  const { user, ready } = useAuth();
  const loc = useLocation();
  if (!ready) return <div className="page"><p className="muted">Loading…</p></div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/residences" element={<Residences />} />
        <Route path="/residences/:slug" element={<Residence />} />
        <Route path="/tour" element={<Tour />} />
        <Route path="/viewing/:reference" element={<ViewingPage />} />
        <Route path="/viewing" element={<ViewingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="residences" element={<AdminResidences />} />
          <Route path="viewings" element={<AdminViewings />} />
          <Route path="leads" element={<AdminLeads />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
