import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  
  // State cho form tạo lịch
  const displayName = localStorage.getItem('displayName');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/doctor/queue').then(res => setQueue(res.data)).catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/doctor/schedules', { date, startTime, endTime });
      setMsg('✅ Đã tạo lịch làm việc thành công!');
      setDate(''); setStartTime(''); setEndTime('');
    } catch (error: any) {
      setMsg('❌ Lỗi: ' + (error.response?.data?.message || 'Không thể tạo lịch'));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* 2. Sửa thẻ h1 ở đây */}
      <div className="flex justify-between items-center bg-teal-600 text-white p-4 shadow-md">
        <h1 className="text-xl font-bold">Cổng Bác Sĩ - Chào {displayName}</h1>
        <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">Đăng xuất</button>
      </div>
      
      <div className="p-8 max-w-4xl mx-auto grid grid-cols-2 gap-8">
        
        {/* Cột trái: Tạo lịch làm việc */}
        <div className="bg-white p-6 rounded shadow-md h-fit">
          <h2 className="text-xl font-bold mb-4 text-teal-600">Tạo Ca Làm Việc</h2>
          <form onSubmit={handleCreateSchedule}>
            <div className="mb-4">
              <label className="block mb-2">Chọn Ngày</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full border p-2 rounded" required />
            </div>
            <div className="mb-4">
              <label className="block mb-2">Giờ Bắt Đầu</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full border p-2 rounded" required />
            </div>
            <div className="mb-4">
              <label className="block mb-2">Giờ Kết Thúc</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full border p-2 rounded" required />
            </div>
            <button type="submit" className="w-full bg-teal-500 text-white p-2 rounded hover:bg-teal-600">Tạo Lịch</button>
          </form>
          {msg && <div className="mt-4 text-teal-700 font-semibold">{msg}</div>}
        </div>

        {/* Cột phải: Hàng đợi bệnh nhân */}
        <div className="bg-white p-6 rounded shadow-md">
          <h2 className="text-xl font-bold mb-4 text-teal-600">Hàng đợi bệnh nhân</h2>
          {queue.length === 0 ? (
            <p className="text-gray-500">Chưa có bệnh nhân nào đang chờ.</p>
          ) : (
            <ul className="space-y-3">
              {queue.map((ticket: any) => (
                <li key={ticket.id} className="border p-3 rounded flex justify-between items-center bg-gray-50">
                  <div>
                    <span className="font-bold text-lg mr-3 text-blue-600">STT: {ticket.number}</span>
                    <span>{ticket.visit?.patient?.fullName}</span>
                  </div>
                  <button className="bg-blue-500 text-white px-4 py-1 rounded">Gọi vào</button>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}