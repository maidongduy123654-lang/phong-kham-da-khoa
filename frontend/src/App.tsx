import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './Login';
import PatientDashboard from './PatientDashboard';
import DoctorDashboard from './DoctorDashboard';
import AdminDashboard from './AdminDashboard';
import StaffDashboard from './StaffDashboard'; // Nhớ tạo file này nếu chưa có

function App() {
  // Khai báo biến token và role từ localStorage
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  // Component Trang chủ chọn cổng đăng nhập
  const Home = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 space-y-4">
      <h1 className="text-3xl font-bold text-blue-700 mb-8">Phòng Khám Đa Khoa</h1>
      <Link to="/login-patient" className="w-64 text-center bg-green-500 text-white p-3 rounded text-lg hover:bg-green-600">
        Dành cho Bệnh nhân
      </Link>
      <Link to="/login-staff" className="w-64 text-center bg-blue-500 text-white p-3 rounded text-lg hover:bg-blue-600">
        Dành cho Nhân viên / Bác sĩ
      </Link>
    </div>
  );

  return (
    <BrowserRouter>
      <Routes>
        {/* Trang chủ */}
        <Route path="/" element={<Home />} />
        
        {/* Cổng đăng nhập */}
        <Route path="/login-patient" element={token && role === 'PATIENT' ? <Navigate to="/patient" /> : <Login title="Đăng nhập Bệnh nhân" expectedRole="PATIENT" />} />
        <Route path="/login-staff" element={
  token && (role === 'ADMIN' || role === 'DOCTOR' || role === 'RECEPTIONIST')
    ? <Navigate to={role === 'ADMIN' ? '/admin' : role === 'DOCTOR' ? '/doctor' : '/staff'} /> 
    : <Login title="Đăng nhập Nhân viên" expectedRole="STAFF" />
} />
        {/* Các trang Dashboard sau khi đăng nhập thành công */}
        <Route path="/patient" element={token && role === 'PATIENT' ? <PatientDashboard /> : <Navigate to="/login-patient" />} />
        <Route path="/doctor" element={token && role === 'DOCTOR' ? <DoctorDashboard /> : <Navigate to="/login-staff" />} />
        <Route path="/admin" element={token && role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/login-staff" />} />
        <Route path="/staff" element={token && (role === 'RECEPTIONIST' || role === 'ADMIN') ? <StaffDashboard /> : <Navigate to="/login-staff" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;