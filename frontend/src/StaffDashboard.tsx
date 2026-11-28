import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function StaffDashboard() {
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState('');
  const [message, setMessage] = useState('');
  const [queue, setQueue] = useState([]);

  // Lấy danh sách hàng đợi (nếu API có hỗ trợ, ở đây tạm gọi API getQueue)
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
  }, []);

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
        await api.post('/reception/checkin/scan', { qrCode });
        setMessage(`✅ Check-in thành công cho bệnh nhân!`);
      setQrCode('');
      fetchQueue(); // Load lại danh sách
    } catch (error: any) {
      setMessage(`❌ Lỗi: ${error.response?.data?.message || 'Mã QR không hợp lệ'}`);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="flex justify-between items-center bg-orange-600 text-white p-4 shadow-md">
        <h1 className="text-xl font-bold">Cổng Lễ Tân</h1>
        <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">Đăng xuất</button>
      </div>
      
      <div className="p-8 max-w-4xl mx-auto grid grid-cols-2 gap-8">
        
        {/* Cột trái: Form Check-in */}
        <div className="bg-white p-6 rounded shadow-md h-fit">
          <h2 className="text-xl font-bold mb-4 text-orange-600">Quét mã QR Check-in</h2>
          <form onSubmit={handleCheckin}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Nhập mã QR (VD: APT-153BA2ED)</label>
              <input 
                type="text" 
                value={qrCode}
                onChange={(e) => setQrCode(e.target.value)}
                className="w-full border p-2 rounded uppercase" 
                placeholder="APT-XXXXXX"
                required
              />
            </div>
            <button type="submit" className="w-full bg-orange-500 text-white p-2 rounded hover:bg-orange-600">
              Xác nhận Check-in
            </button>
          </form>
          {message && <div className="mt-4 p-3 bg-yellow-100 text-yellow-800 rounded">{message}</div>}
        </div>

        {/* Cột phải: Danh sách hàng đợi */}
        <div className="bg-white p-6 rounded shadow-md">
          <h2 className="text-xl font-bold mb-4 text-orange-600">Hàng đợi phòng khám</h2>
          {queue.length === 0 ? (
            <p className="text-gray-500">Chưa có bệnh nhân trong hàng đợi.</p>
          ) : (
            <ul className="space-y-3">
              {queue.map((ticket: any) => (
                <li key={ticket.id} className="border p-3 rounded flex justify-between items-center bg-gray-50">
                  <div>
                    <span className="font-bold text-lg mr-3 text-blue-600">STT: {ticket.number}</span>
                    <span>{ticket.visit?.patient?.fullName}</span>
                  </div>
                  <span className="text-sm text-gray-500">{ticket.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>
    </div>
  );
}