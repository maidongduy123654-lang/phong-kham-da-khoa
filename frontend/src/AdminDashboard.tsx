import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [message, setMessage] = useState('');

  const displayName = localStorage.getItem('displayName') || 'Quản trị viên';

  useEffect(() => {
    api.get('/admin/schedules')
      .then(res => setSchedules(res.data))
      .catch(err => setMessage('Lỗi khi tải lịch: ' + err.message));
    api.get('/admin/dashboard/metrics')
      .then(res => setMetrics(res.data))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex justify-between items-center bg-purple-600 text-white p-4 shadow-md">
        <h1 className="text-xl font-bold">Cổng Quản Trị Viên - Chào {displayName}</h1>
        <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">Đăng xuất</button>
      </div>

      <div className="p-8 max-w-6xl mx-auto">
        {metrics && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Tổng ca hôm nay</p>
              <p className="text-3xl font-bold text-blue-700">{metrics.totalVisits}</p>
            </div>
            <div className="bg-yellow-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Đang chờ</p>
              <p className="text-3xl font-bold text-yellow-700">{metrics.waiting}</p>
            </div>
            <div className="bg-green-100 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Hoàn thành</p>
              <p className="text-3xl font-bold text-green-700">{metrics.completed}</p>
            </div>
          </div>
        )}

        <h2 className="text-2xl font-bold mb-6 text-purple-700">Lịch Trực Của Bác Sĩ</h2>

        {message && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{message}</div>}

        <div className="bg-white rounded shadow-md overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-purple-100">
              <tr>
                <th className="p-4 border-b">STT</th>
                <th className="p-4 border-b">Bác Sĩ</th>
                <th className="p-4 border-b">Phòng</th>
                <th className="p-4 border-b">Ngày Khám</th>
                <th className="p-4 border-b">Khung Giờ</th>
                <th className="p-4 border-b">Trạng Thái</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    Chưa có lịch làm việc nào được tạo.
                  </td>
                </tr>
              ) : (
                schedules.map((schedule: any, index: number) => (
                  <tr key={schedule.id} className="hover:bg-gray-50">
                    <td className="p-4 border-b">{index + 1}</td>
                    <td className="p-4 border-b font-semibold">{schedule.doctor?.fullName || 'N/A'}</td>
                    <td className="p-4 border-b">{schedule.doctor?.roomNo || 'N/A'}</td>
                    <td className="p-4 border-b">{formatDate(schedule.date)}</td>
                    <td className="p-4 border-b">{schedule.startTime} - {schedule.endTime}</td>
                    <td className="p-4 border-b">
                      {schedule.isBooked ? (
                        <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-semibold">Đã có người đặt</span>
                      ) : (
                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-semibold">Còn trống</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}