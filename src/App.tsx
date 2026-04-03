import { Routes, Route } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import WebhookManager from './pages/WebhookManager';
import Messaging from './pages/Messaging';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/webhook" element={<WebhookManager />} />
        <Route path="/messaging" element={<Messaging />} />
      </Route>
    </Routes>
  );
}

export default App;
