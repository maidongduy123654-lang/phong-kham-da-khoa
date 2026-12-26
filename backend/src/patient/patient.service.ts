import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { randomUUID } from 'crypto';
import { Appointment, Doctor, Schedule, Specialty, Visit } from '../entities';
import { CreateAppointmentDto } from './dto/create-appointment.dto';

@Injectable()
export class PatientService {
  constructor(
    @InjectRepository(Specialty) private specialtyRepo: Repository<Specialty>,
    @InjectRepository(Doctor) private doctorRepo: Repository<Doctor>,
    @InjectRepository(Schedule) private scheduleRepo: Repository<Schedule>,
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Visit) private visitRepo: Repository<Visit>,
  ) {}

  async getSpecialties() {
    return this.specialtyRepo.find();
  }

  async getDoctorsBySpecialty(specialtyId: string) {
    return this.doctorRepo.find({ where: { specialtyId } });
  }

  async getSlots(doctorId: string, date: string) {
    const searchDate = new Date(date).toISOString().split('T')[0];
    return this.scheduleRepo.find({
      where: { doctorId, date: searchDate as any, isBooked: false },
      order: { startTime: 'ASC' },
    });
  }

  async createAppointment(patientId: string, dto: CreateAppointmentDto) {
    const schedule = await this.scheduleRepo.findOne({ where: { id: dto.slotId } });
    if (!schedule || schedule.isBooked) throw new BadRequestException('Slot không khả dụng');

    const qrCode = `APT-${randomUUID().slice(0, 8).toUpperCase()}`;
    const appointment = this.appointmentRepo.create({
      id: randomUUID().replace(/-/g, '').slice(0, 26),
      patientId,
      doctorId: dto.doctorId,
      scheduleId: dto.slotId,
      qrCode,
      reason: dto.reason,
    } as any);

    schedule.isBooked = true;
    await this.scheduleRepo.save(schedule);
    await this.appointmentRepo.save(appointment);

    return appointment;
  }

  async checkin(qrCode: string) {
    const cleanQr = qrCode?.trim();
    const appointment = await this.appointmentRepo.findOne({ where: { qrCode: cleanQr } });
    if (!appointment) throw new NotFoundException('QR không hợp lệ');
    if (appointment.status !== 'BOOKED') throw new BadRequestException('Lịch hẹn không hợp lệ');

    appointment.status = 'CHECKED_IN' as any;
    await this.appointmentRepo.save(appointment);

    const visit = this.visitRepo.create({
      id: randomUUID().replace(/-/g, '').slice(0, 26),
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      status: 'CHECKED_IN',
      checkedInAt: new Date(),
    } as any);
    await this.visitRepo.save(visit);

    return { message: 'Check-in thành công', visit };
  }

  async getMyAppointments(patientId: string) {
    return this.appointmentRepo.find({
      where: { patientId },
      relations: { doctor: true, schedule: true } as any,
      order: { createdAt: 'DESC' },
    });
  }

  async getMyVisits(patientId: string) {
    return this.visitRepo.find({
      where: { patientId },
      relations: { doctor: true, appointment: true } as any,
      order: { createdAt: 'DESC' },
    });
  }

  async getMyPrescriptions(patientId: string) {
    const visits = await this.visitRepo.find({
      where: { patientId },
      relations: { prescription: { items: { drug: true } } } as any,
      order: { createdAt: 'DESC' },
    });
    return visits
      .filter((v: any) => v.prescription)
      .map((v: any) => ({
        visitId: v.id,
        createdAt: v.createdAt,
        prescription: v.prescription,
      }));
  }

  async getMyInvoices(patientId: string) {
    const invoiceRepo = this.visitRepo.manager.getRepository('Invoice');
    const visits = await this.visitRepo.find({ where: { patientId } });
    const visitIds = visits.map(v => v.id);
    if (visitIds.length === 0) return [];
    return invoiceRepo.find({
      where: { visitId: In(visitIds) } as any,
      order: { createdAt: 'DESC' },
    });
  }
}