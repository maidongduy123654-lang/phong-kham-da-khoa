import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState('');
  const [message, setMessage] = useState('');
  const [queue, setQueue] = useState([]);
  
  const displayName = localStorage.getItem('displayName') || 'Lễ tân';

  const fetchQueue = async () => {
    try {
      const res = await api.get('/reception/queues');
      setQueue(res.data);
    } catch (error) {
      console.log('Lỗi lấy hàng đợi', error);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 5000); // tự refresh mỗi 5 giây
    return () => clearInterval(interval);
  }, []);

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/reception/checkin/scan', { qrCode });
      setMessage(`✅ Check-in thành công!`);
      setQrCode('');
      fetchQueue();
    } catch (error: any) {
      setMessage(`❌ Lỗi: ${error.response?.data?.message || 'Mã QR không hợp lệ'}`);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/'; // Ép tải lại trang chủ
  };

  return (
    <div className="min-h-screen bg-orange-50/50">
      {/* Header Cam */}
      <div className="flex justify-between items-center bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">🛎️ Cổng Lễ Tân - {displayName}</h1>
        <button onClick={handleLogout} className="bg-white/20 hover:bg-white/30 px-5 py-2 rounded-lg font-semibold transition-all">Đăng xuất</button>
      </div>
      
      <div className="p-8 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Cột trái: Form Check-in */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-orange-100 h-fit">
          <div className="flex items-center mb-6 border-b pb-4">
            <span className="text-2xl mr-3">📷</span>
            <h2 className="text-xl font-extrabold text-gray-800">Quét mã QR Check-in</h2>
          </div>
          
          <form onSubmit={handleCheckin} className="space-y-4">
            <div>
              <label className="block mb-2 font-bold text-gray-700 text-sm">Nhập mã QR (VD: APT-153BA2ED)</label>
              <input 
                type="text" 
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                className="w-full border-2 border-orange-200 p-4 rounded-xl uppercase text-lg font-mono focus:outline-none focus:border-orange-500 bg-orange-50/30 text-center tracking-widest" 
                placeholder="APT-XXXXXX"
                required
              />
            </div>
            <button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all">
              Xác nhận Check-in
            </button>
          </form>
          {message && <div className={`mt-4 p-4 rounded-lg font-bold text-center ${message.includes('✅') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{message}</div>}
        </div>

        {/* Cột phải: Danh sách hàng đợi */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-orange-100">
          <div className="flex items-center mb-6 border-b pb-4">
            <span className="text-2xl mr-3">📋</span>
            <h2 className="text-xl font-extrabold text-gray-800">Hàng Đợi Phòng Khám</h2>
          </div>
          
          {queue.length === 0 ? (
            <p className="text-gray-400 italic text-center py-10">Chưa có bệnh nhân trong hàng đợi.</p>
          ) : (
            <ul className="space-y-3">
              {queue.map((ticket: any) => (
                <li key={ticket.id} className="border border-gray-100 p-4 rounded-xl flex justify-between items-center bg-white shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center">
                    <span className="bg-orange-100 text-orange-700 font-extrabold text-lg w-10 h-10 flex items-center justify-center rounded-full mr-4">
                      {ticket.number}
                    </span>
                    <span className="font-semibold text-gray-700">{ticket.visit?.patient?.fullName}</span>
                  </div>
                  <span className="text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">{ticket.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}