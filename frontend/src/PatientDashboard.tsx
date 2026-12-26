import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';

export default function PatientDashboard() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const navigate = useNavigate();
  const [specialties, setSpecialties] = useState([]);
  const [selectedSpec, setSelectedSpec] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [message, setMessage] = useState('');
  const [visits, setVisits] = useState([]);

  useEffect(() => {
    api.get('/patient/specialties').then(res => setSpecialties(res.data));
    api.get('/patient/me/visits').then(res => setVisits(res.data)).catch(() => {});
  }, []);

  const handleSpecChange = (e: any) => {
    const specId = e.target.value;
    setSelectedSpec(specId);
    api.get(`/patient/specialties/${specId}/doctors`).then(res => setDoctors(res.data));
  };

  const handleDoctorChange = (e: any) => {
    const docId = e.target.value;
    setSelectedDoctor(docId);
    api.get(`/patient/doctors/${docId}/slots?date=${selectedDate}`).then(res => setSlots(res.data));
  };

  const handleBook = async () => {
    try {
      const res = await api.post('/patient/appointments', {
        doctorId: selectedDoctor,
        slotId: selectedSlot,
        date: selectedDate,
        reason: 'Khám bệnh',
      });
      setMessage(`Đặt lịch thành công! Mã QR của bạn là: ${res.data.qrCode}`);
    } catch (error: any) {
      setMessage('Lỗi: ' + (error.response?.data?.message || 'Không thể đặt lịch'));
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
  };
  const displayName = localStorage.getItem('displayName') || 'Bệnh nhân';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex justify-between items-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide">Cổng Bệnh Nhân - Chào {displayName}</h1>
        <button onClick={handleLogout} className="bg-white/20 hover:bg-white/30 px-5 py-2 rounded-lg font-semibold transition-all">Đăng xuất</button>
      </div>

      <div className="p-8 max-w-2xl mx-auto mt-8 bg-white shadow-xl rounded-2xl border border-gray-100">
        <div className="flex items-center mb-8 border-b pb-4">
          <span className="text-3xl mr-3">📅</span>
          <h2 className="text-2xl font-extrabold text-gray-800">Đặt Lịch Khám Bệnh</h2>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block mb-2 font-bold text-gray-700 text-sm">1. Chọn Chuyên Khoa</label>
            <select onChange={handleSpecChange} className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-gray-50">
              <option value="">-- Chọn chuyên khoa --</option>
              {specialties.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {doctors.length > 0 && (
            <div>
              <label className="block mb-2 font-bold text-gray-700 text-sm">2. Chọn Bác Sĩ</label>
              <select onChange={handleDoctorChange} className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-blue-500 bg-gray-50">
                <option value="">-- Chọn bác sĩ --</option>
                {doctors.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.fullName}</option>
                ))}
              </select>
            </div>
          )}

          {selectedDoctor && (
            <div>
              <label className="block mb-2 font-bold text-gray-700 text-sm">3. Chọn Ngày Khám</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  if (selectedDoctor) {
                    api.get(`/patient/doctors/${selectedDoctor}/slots?date=${e.target.value}`).then(res => setSlots(res.data));
                  }
                }}
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-blue-500 bg-gray-50"
              />
            </div>
          )}

          {slots.length > 0 && (
            <div>
              <label className="block mb-2 font-bold text-gray-700 text-sm">4. Chọn Khung Giờ</label>
              <select value={selectedSlot} onChange={(e) => setSelectedSlot(e.target.value)} className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-blue-500 bg-gray-50">
                <option value="">-- Chọn giờ --</option>
                {slots.map((slot: any) => (
                  <option key={slot.id} value={slot.id}>{slot.startTime} - {slot.endTime}</option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleBook}
            disabled={!selectedSlot}
            className={`w-full p-4 rounded-xl mt-6 text-white font-bold text-lg shadow-lg transition-all ${
              selectedSlot ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-xl hover:-translate-y-1' : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {selectedSlot ? 'Xác nhận Đặt lịch' : 'Vui lòng chọn đủ thông tin'}
          </button>

          {message && (
            <div className="mt-6 p-5 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 rounded-r-lg shadow-sm">
              <p className="font-bold">{message}</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-8 max-w-2xl mx-auto mt-4 bg-white shadow-xl rounded-2xl border border-gray-100">
        <h2 className="text-xl font-bold mb-4">Lịch sử khám</h2>
        {visits.length === 0 ? (
          <p className="text-gray-400">Chưa có lịch sử khám</p>
        ) : (
          <ul className="space-y-3">
            {visits.map((v: any) => (
              <li key={v.id} className="border p-3 rounded-lg">
                <p className="font-semibold">{v.doctor?.fullName || 'Bác sĩ'}</p>
                <p className="text-sm text-gray-600">Trạng thái: {v.status}</p>
                <p className="text-sm text-gray-500">
                  {new Date(v.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}