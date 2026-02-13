import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import StoreManager from './pages/admin/StoreManager';
import ContractManager from './pages/admin/ContractManager'; 
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import InvoiceManager from './pages/admin/InvoiceManager';
import FranchiseeDashboard from './pages/portal/FranchiseeDashboard'; 
import RevenueManager from './pages/admin/RevenueManager';
import UserManager from './pages/admin/UserManager';

const AdminMenu = () => (
  <div style={{ background: '#333', padding: '10px', marginBottom: '20px' }}>
    <Link to="/admin/stores" style={{ color: 'white', marginRight: '20px', textDecoration: 'none' }}>🏪 Quản lý Cửa Hàng</Link>
    <Link to="/admin/users" style={{ color: '#00ff00', textDecoration: 'none', fontWeight: 'bold' }}>👥 Users</Link>
    <Link to="/admin/contracts" style={{ color: 'white', marginRight: '20px', textDecoration: 'none' }}>📜 Quản lý Hợp Đồng</Link>
    <Link to="/admin/revenues" style={{ color: '#00bcd4', marginRight: '15px', textDecoration: 'none' }}>🕵️ Duyệt Doanh Thu</Link>
    <Link to="/admin/invoices" style={{ color: '#ffc107', marginRight: '20px', textDecoration: 'none', fontWeight: 'bold' }}>💸 Tài Chính</Link>
    <Link to="/login" style={{ color: 'red', float: 'right', textDecoration: 'none' }} onClick={() => localStorage.clear()}>Đăng xuất</Link>
  </div>
);

const AdminLayout = ({ children }) => (
  <div>
    <AdminMenu />
    {children}
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        {/* --- KHU VỰC ADMIN --- */}
        {/* 👇 DÒNG QUAN TRỌNG: Thêm dòng này để sửa lỗi màn hình trắng 👇 */}
        <Route path="/admin/dashboard" element={<Navigate to="/admin/invoices" />} />

        <Route path="/admin/stores" element={<AdminLayout><StoreManager /></AdminLayout>} />
        <Route path="/admin/contracts" element={<AdminLayout><ContractManager /></AdminLayout>} />
        <Route path="/admin/invoices" element={<AdminLayout><InvoiceManager /></AdminLayout>} />
        <Route path="/admin/revenues" element={<AdminLayout><RevenueManager /></AdminLayout>} />
        <Route path="/admin/users" element={<AdminLayout><UserManager /></AdminLayout>} />
        
        {/* --- KHU VỰC CHỦ QUÁN --- */}
        <Route path="/portal/dashboard" element={<FranchiseeDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;