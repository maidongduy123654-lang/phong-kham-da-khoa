import { useState } from 'react';
import { api } from './api';

export default function Login({ title, expectedRole }: { title: string, expectedRole: string }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { username, password });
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
      localStorage.setItem('displayName', res.data.user.displayName); // Lưu tên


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
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">{title}</h2>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Tên đăng nhập</label>
          <input type="text" className="w-full border p-2 rounded" onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 mb-2">Mật khẩu</label>
          <input type="password" className="w-full border p-2 rounded" onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Đăng nhập</button>
      </form>
    </div>
  );
}