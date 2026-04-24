import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Components
import Sidebar from './components/Sidebar';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import Tables from './pages/Tables';
import Orders from './pages/Orders';
import Kitchen from './pages/Kitchen';
import Billing from './pages/Billing';
import QRMenu from './pages/QRMenu';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
};

const MainLayout = ({ children }) => {
  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/public/menu/:tableId" element={<QRMenu />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout><Dashboard /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/menu" element={
              <ProtectedRoute roles={['Admin', 'Waiter', 'Chef']}>
                <MainLayout><Menu /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/tables" element={
              <ProtectedRoute roles={['Admin', 'Waiter']}>
                <MainLayout><Tables /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute roles={['Admin', 'Waiter']}>
                <MainLayout><Orders /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/kitchen" element={
              <ProtectedRoute roles={['Admin', 'Chef']}>
                <MainLayout><Kitchen /></MainLayout>
              </ProtectedRoute>
            } />
            <Route path="/bills" element={
              <ProtectedRoute roles={['Admin', 'Waiter']}>
                <MainLayout><Billing /></MainLayout>
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
