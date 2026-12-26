import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [drugs, setDrugs] = useState([]);
  const [selectedDrugId, setSelectedDrugId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [msg, setMsg] = useState('');
  const [warnings, setWarnings] = useState<any[]>([]);

  const displayName = localStorage.getItem('displayName') || 'Bác sĩ';

  const fetchQueue = async () => {
    try {
      const res = await api.get('/doctor/queue');
      setQueue(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchQueue();
    api.get('/doctor/drugs').then(res => setDrugs(res.data)).catch(() => {});
    const interval = setInterval(fetchQueue, 5000); // tự refresh mỗi 5 giây
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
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

  const handleCall = async (ticketId: string) => {
    try {
      await api.post(`/doctor/queue/${ticketId}/call`);
      setMsg('✅ Đã gọi bệnh nhân');
      fetchQueue();
    } catch (error: any) {
      setMsg('❌ Lỗi: ' + (error.response?.data?.message || 'Không thể gọi'));
    }
  };

  const handlePrescribe = async (visitId: string) => {
    if (!selectedDrugId) {
      setMsg('❌ Vui lòng chọn thuốc trước khi kê đơn');
      return;
    }
    try {
      const res = await api.post(`/doctor/visits/${visitId}/prescription`, {
        items: [{ drugId: selectedDrugId, dosage: '500mg x 2', qty: 10, days: 5 }],
        diagnosisIcd10: 'R51',
        advice: 'Uống nhiều nước',
      });
      setMsg('✅ Kê đơn thành công');
      setWarnings(res.data.warnings || []);
    } catch (error: any) {
      setMsg('❌ Lỗi: ' + (error.response?.data?.message || 'Không thể kê đơn'));
    }
  };

  const handleComplete = async (visitId: string) => {
    try {
      await api.post(`/doctor/visits/${visitId}/complete`);
      setMsg('✅ Đã hoàn thành ca khám');
      fetchQueue();
    } catch (error: any) {
      setMsg('❌ Lỗi: ' + (error.response?.data?.message || 'Không thể hoàn thành'));
    }
  };

  const waitingList = queue.filter((t: any) => t.status === 'WAITING');
  const calledList = queue.filter((t: any) => t.status === 'CALLED');

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex justify-between items-center bg-gradient-to-r from-teal-600 to-cyan-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">🩺 Cổng Bác Sĩ - BS. {displayName}</h1>
        <button onClick={handleLogout} className="bg-white/20 hover:bg-white/30 px-5 py-2 rounded-lg font-semibold transition-all">Đăng xuất</button>
      </div>

      <div className="p-8 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Cột trái: Tạo lịch */}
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
          {warnings.length > 0 && (
            <div className="mt-4 bg-red-100 border-l-4 border-red-500 p-4">
              <p className="font-bold text-red-700">⚠️ Cảnh báo dị ứng:</p>
              {warnings.map((w, i) => (
                <p key={i} className="text-red-600 text-sm">{w.message}</p>
              ))}
            </div>
          )}
        </div>

        {/* Cột phải: Hàng đợi + Đang khám */}
        <div className="space-y-6">
          {/* Hàng đợi chờ */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
            <div className="flex items-center mb-6 border-b pb-4">
              <span className="text-2xl mr-3">🧑‍🤝‍🧑</span>
              <h2 className="text-xl font-extrabold text-gray-800">Hàng Đợi Chờ</h2>
            </div>
            {waitingList.length === 0 ? (
              <p className="text-gray-400 italic text-center py-6">Không có bệnh nhân chờ.</p>
            ) : (
              <ul className="space-y-3">
                {waitingList.map((ticket: any) => (
                  <li key={ticket.id} className="border border-gray-200 p-4 rounded-xl flex justify-between items-center bg-gray-50 hover:bg-white hover:shadow-md transition-all">
                    <div className="flex items-center">
                      <span className="bg-teal-100 text-teal-800 font-bold text-xl px-3 py-1 rounded-lg mr-4">
                        {ticket.number}
                      </span>
                      <span className="font-semibold text-gray-700">{ticket.visit?.patient?.fullName}</span>
                    </div>
                    <button onClick={() => handleCall(ticket.id)} className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-all">
                      Gọi vào
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Đang khám */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-teal-200">
            <div className="flex items-center mb-6 border-b pb-4">
              <span className="text-2xl mr-3">🩺</span>
              <h2 className="text-xl font-extrabold text-teal-800">Đang Khám</h2>
            </div>
            {calledList.length === 0 ? (
              <p className="text-gray-400 italic text-center py-6">Chưa gọi bệnh nhân nào.</p>
            ) : (
              <ul className="space-y-3">
                {calledList.map((ticket: any) => (
                  <li key={ticket.id} className="border border-teal-200 p-4 rounded-xl bg-teal-50">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center">
                        <span className="bg-teal-600 text-white font-bold text-xl px-3 py-1 rounded-lg mr-4">
                          {ticket.number}
                        </span>
                        <span className="font-semibold text-gray-700">{ticket.visit?.patient?.fullName}</span>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="block mb-1 text-sm font-bold text-gray-700">Chọn thuốc</label>
                      <select
                        value={selectedDrugId}
                        onChange={e => setSelectedDrugId(e.target.value)}
                        className="w-full border border-gray-300 p-2 rounded-lg bg-white"
                      >
                        <option value="">-- Chọn thuốc --</option>
                        {drugs.map((d: any) => (
                          <option key={d.id} value={d.id}>
                            {d.name} ({d.unit}) — {d.price}đ
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handlePrescribe(ticket.visit?.id || ticket.visitId)} className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-600 transition-all">
                        Kê đơn
                      </button>
                      <button onClick={() => handleComplete(ticket.visit?.id || ticket.visitId)} className="flex-1 bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-purple-600 transition-all">
                        Hoàn thành
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}