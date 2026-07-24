import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Orders from './components/Orders';
import Settings from './components/Settings';

// Admin / Migrated Seller Routes
import ProductList from './components/seller/ProductList';
import AddProduct from './components/seller/AddProduct';
import InventoryAlerts from './components/seller/InventoryAlerts';
import Promotions from './components/seller/Promotions';
import Reviews from './components/seller/Reviews';
import Analytics from './components/seller/Analytics';
import Support from './components/seller/Support';
import StoreProfile from './components/seller/StoreProfile';
import SettingsNotifications from './components/seller/SettingsNotifications';
import CheckoutDemo from './components/CheckoutDemo';

function AdminLayout({ appName, onLogout }: { appName: string, onLogout: () => void }) {
  const [dbError, setDbError] = useState(false);

  useEffect(() => {
    async function checkDb() {
      // Lightweight check to see if tables exist
      const { error } = await supabase.from('products').select('id').limit(1);
      if (error && (error.code === '42P01' || error.code === 'PGRST205')) {
        // 42P01 / PGRST205 is relation does not exist
        setDbError(true);
      }
    }
    checkDb();
  }, []);

  return (
    <div className="flex h-screen bg-[#F5F5F7] text-gray-900 font-sans selection:bg-black/10">
      <Sidebar appName={appName} onLogout={onLogout} />
      <main className="flex-1 overflow-auto flex flex-col relative">
        {dbError && (
          <div className="bg-red-500 text-white px-4 py-2 text-sm text-center font-medium sticky top-0 z-50 shadow-md">
            ⚠ Running in demo mode — database tables not found. Please run the migration script in Supabase.
          </div>
        )}
        <div className="p-6 md:p-10 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [appName, setAppName] = useState(() => {
    return localStorage.getItem('appName') || 'COD Manager';
  });

  useEffect(() => {
    localStorage.setItem('appName', appName);
  }, [appName]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAdminLoggedIn(!!session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdminLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdminLoggedIn(false);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] text-gray-500">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route path="/checkout" element={<CheckoutDemo />} />
      <Route 
        path="/admin/login" 
        element={
          isAdminLoggedIn 
            ? <Navigate to="/admin" replace /> 
            : <Login onLogin={() => setIsAdminLoggedIn(true)} appName={appName + " Admin"} />
        } 
      />
      <Route 
        path="/admin" 
        element={
          isAdminLoggedIn 
            ? <AdminLayout appName={appName} onLogout={handleLogout} /> 
            : <Navigate to="/admin/login" replace />
        } 
      >
        <Route index element={<Dashboard />} />
        
        {/* Products */}
        <Route path="products">
          <Route index element={<ProductList />} />
          <Route path="add" element={<AddProduct />} />
          <Route path="alerts" element={<InventoryAlerts />} />
        </Route>

        {/* Admin/General */}
        <Route path="orders" element={<Orders />} />
        <Route path="promotions" element={<Promotions />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="support" element={<Support />} />
        
        {/* Settings */}
        <Route path="settings">
          <Route index element={<Settings appName={appName} setAppName={setAppName} />} />
          <Route path="profile" element={<StoreProfile />} />
          <Route path="notifications" element={<SettingsNotifications />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}



