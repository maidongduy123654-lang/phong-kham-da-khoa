import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex justify-between items-center bg-purple-600 text-white p-4 shadow-md">
        <h1 className="text-xl font-bold">Cổng Quản Trị Viên (Admin)</h1>
        <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">Đăng xuất</button>
      </div>
      
      <div className="p-8 max-w-4xl mx-auto text-center mt-20">
        <h2 className="text-3xl font-bold text-gray-700 mb-4">Chào mừng Admin!</h2>
        <p className="text-gray-500">Các chức năng quản lý tài khoản và thống kê đang được phát triển.</p>
      </div>
    </div>
  );
}