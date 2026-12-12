import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [msg, setMsg] = useState('');
  
  const displayName = localStorage.getItem('displayName') || 'Bác sĩ';

  useEffect(() => {
    api.get('/doctor/queue').then(res => setQueue(res.data)).catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/'; // Ép tải lại trang chủ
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
    <div className="min-h-screen bg-slate-50">
      {/* Header Teal */}
      <div className="flex justify-between items-center bg-gradient-to-r from-teal-600 to-cyan-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">🩺 Cổng Bác Sĩ - BS. {displayName}</h1>
        <button onClick={handleLogout} className="bg-white/20 hover:bg-white/30 px-5 py-2 rounded-lg font-semibold transition-all">Đăng xuất</button>
      </div>
      
      <div className="p-8 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Cột trái: Tạo lịch làm việc */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 h-fit">
          <div className="flex items-center mb-6 border-b pb-4">
            <span className="text-2xl mr-3">📅</span>
            <h2 className="text-xl font-extrabold text-gray-800">Tạo Ca Làm Việc</h2>
          </div>
          
          <form onSubmit={handleCreateSchedule} className="space-y-4">
            <div>
              <label className="block mb-2 font-bold text-gray-700 text-sm">Chọn Ngày</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-teal-500 bg-gray-50" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-bold text-gray-700 text-sm">Giờ Bắt Đầu</label>
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-teal-500 bg-gray-50" required />
              </div>
              <div>
                <label className="block mb-2 font-bold text-gray-700 text-sm">Giờ Kết Thúc</label>
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-teal-500 bg-gray-50" required />
              </div>
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 text-white p-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all mt-2">
              Tạo Lịch Trực
            </button>
          </form>
          {msg && <div className="mt-4 p-3 bg-teal-50 text-teal-700 rounded-lg font-semibold text-sm">{msg}</div>}
        </div>

        {/* Cột phải: Hàng đợi bệnh nhân */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
          <div className="flex items-center mb-6 border-b pb-4">
            <span className="text-2xl mr-3">🧑‍🤝‍🧑</span>
            <h2 className="text-xl font-extrabold text-gray-800">Hàng Đợi Bệnh Nhân</h2>
          </div>
          
          {queue.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-400 italic">Chưa có bệnh nhân nào đang chờ.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {queue.map((ticket: any) => (
                <li key={ticket.id} className="border border-gray-200 p-4 rounded-xl flex justify-between items-center bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                  <div className="flex items-center">
                    <span className="bg-teal-100 text-teal-800 font-bold text-xl px-3 py-1 rounded-lg mr-4">
                      {ticket.number}
                    </span>
                    <span className="font-semibold text-gray-700">{ticket.visit?.patient?.fullName}</span>
                  </div>
                  <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-all">Gọi vào</button>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}