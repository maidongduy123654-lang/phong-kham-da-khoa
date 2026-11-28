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

  useEffect(() => {
    api.get('/patient/specialties').then(res => setSpecialties(res.data));
  }, []);

  const handleSpecChange = (e: any) => {
    const specId = e.target.value;
    setSelectedSpec(specId);
    api.get(`/patient/specialties/${specId}/doctors`).then(res => setDoctors(res.data));
  };

  const handleDoctorChange = (e: any) => {
    const docId = e.target.value;
    setSelectedDoctor(docId);
    // Dùng selectedDate thay vì hardcode ngày mai
    api.get(`/patient/doctors/${docId}/slots?date=${selectedDate}`).then(res => setSlots(res.data));
  };

  const handleBook = async () => {
    try {
      const res = await api.post('/patient/appointments', {
        doctorId: selectedDoctor,
        slotId: selectedSlot,
        date: selectedDate,
        reason: 'Khám bệnh'
      });
      setMessage(`Đặt lịch thành công! Mã QR của bạn là: ${res.data.qrCode}`);
    } catch (error: any) {
      setMessage('Lỗi: ' + (error.response?.data?.message || 'Không thể đặt lịch'));
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Thanh Header có nút Đăng xuất */}
      <div className="flex justify-between items-center bg-green-600 text-white p-4 shadow-md">
        <h1 className="text-xl font-bold">Cổng Bệnh Nhân</h1>
        <button onClick={handleLogout} className="bg-red-500 px-4 py-2 rounded hover:bg-red-600">Đăng xuất</button>
      </div>

      {/* Nội dung đặt lịch */}
      <div className="p-8 max-w-2xl mx-auto bg-white shadow-md rounded mt-10">
        <h2 className="text-2xl font-bold mb-6 text-blue-600">Đặt Lịch Khám Bệnh</h2>
        
        <div className="mb-4">
          <label className="block mb-2 font-semibold">1. Chọn Chuyên Khoa</label>
          <select onChange={handleSpecChange} className="w-full border p-2 rounded">
            <option value="">-- Chọn chuyên khoa --</option>
            {specialties.map((s: any) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {doctors.length > 0 && (
          <div className="mb-4">
            <label className="block mb-2 font-semibold">2. Chọn Bác Sĩ</label>
            <select onChange={handleDoctorChange} className="w-full border p-2 rounded">
              <option value="">-- Chọn bác sĩ --</option>
              {doctors.map((d: any) => (
                <option key={d.id} value={d.id}>{d.fullName}</option>
              ))}
            </select>
          </div>
        )}

        {/* THÊM Ô CHỌN NGÀY Ở ĐÂY */}
        {selectedDoctor && (
          <div className="mb-4">
            <label className="block mb-2 font-semibold">3. Chọn Ngày Khám</label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                if (selectedDoctor) {
                  api.get(`/patient/doctors/${selectedDoctor}/slots?date=${e.target.value}`).then(res => setSlots(res.data));
                }
              }}
              className="w-full border p-2 rounded"
            />
          </div>
        )}

        {slots.length > 0 && (
          <div className="mb-4">
            <label className="block mb-2 font-semibold">4. Chọn Khung Giờ</label>
            <select onChange={(e) => setSelectedSlot(e.target.value)} className="w-full border p-2 rounded">
              <option value="">-- Chọn giờ --</option>
              {slots.map((slot: any) => (
                <option key={slot.id} value={slot.id}>{slot.startTime} - {slot.endTime}</option>
              ))}
            </select>
          </div>
        )}

        {/* NÚT ĐẶT LỊCH */}
        <button 
          onClick={handleBook} 
          disabled={!selectedSlot} 
          className={`w-full p-2 rounded mt-4 text-white font-bold ${
            selectedSlot ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          {selectedSlot ? 'Xác nhận Đặt lịch' : 'Vui lòng chọn đủ thông tin'}
        </button>

        {/* HIỂN THỊ THÔNG BÁO (Đã gộp làm 1) */}
        {message && (
          <div className="mt-6 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700">
            <p className="font-bold">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}