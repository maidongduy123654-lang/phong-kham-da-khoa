import { useState } from 'react';
import { api } from './api';

export default function Login({ title, expectedRole }: { title: string, expectedRole: string }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { username, password });
      console.log("Dữ liệu API trả về:", res.data); // <-- Xem nó in ra gì
      const userRole = res.data.user.role;

      if (expectedRole === 'STAFF' && userRole === 'PATIENT') {
        alert('Tài khoản bệnh nhân không thể đăng nhập vào cổng nhân viên!');
        return;
      }
      if (expectedRole === 'PATIENT' && userRole !== 'PATIENT') {
        alert('Vui lòng đăng nhập bằng tài khoản bệnh nhân!');
        return;
      }

      // Lưu token
      localStorage.setItem('token', res.data.access_token);
      localStorage.setItem('role', userRole);
      localStorage.setItem('displayName', res.data.user.displayName || res.data.user.username);


      // Dùng window.location.href để ép tải lại trang
      if (userRole === 'PATIENT') window.location.href = '/patient';
      else if (userRole === 'DOCTOR') window.location.href = '/doctor';
      else if (userRole === 'ADMIN') window.location.href = '/admin';
      else window.location.href = '/staff';
      
    } catch (error: any) {
      alert(error.response?.data?.message || 'Sai tài khoản hoặc mật khẩu!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop')] bg-cover bg-center">
      {/* Lớp phủ mờ */}
      <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-sm"></div>
      
      <form onSubmit={handleLogin} className="relative z-10 bg-white/90 backdrop-blur-md p-10 rounded-3xl shadow-2xl w-[400px] border border-white/50">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🏥</div>
          <h2 className="text-2xl font-extrabold text-gray-800">{title}</h2>
        </div>

        <div className="mb-5">
          <label className="block text-gray-700 font-semibold mb-2 text-sm">Tên đăng nhập</label>
          <input 
            type="text" 
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white" 
            placeholder="Nhập tài khoản..."
            onChange={(e) => setUsername(e.target.value)} 
          />
        </div>
        
        <div className="mb-8">
          <label className="block text-gray-700 font-semibold mb-2 text-sm">Mật khẩu</label>
          <input 
            type="password" 
            className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-white" 
            placeholder="Nhập mật khẩu..."
            onChange={(e) => setPassword(e.target.value)} 
          />
        </div>

        <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold p-3 rounded-lg shadow-lg hover:shadow-xl hover:opacity-90 transition-all">
          Đăng nhập
        </button>
      </form>
    </div>
  );
}