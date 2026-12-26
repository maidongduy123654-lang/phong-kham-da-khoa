import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import {
  Appointment, Visit, Invoice, QueueTicket,
  QueueType, QueueStatus, VisitStatus,
} from '../entities';

@Injectable()
export class ReceptionService {
  constructor(
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(Visit) private visitRepo: Repository<Visit>,
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
    @InjectRepository(QueueTicket) private queueRepo: Repository<QueueTicket>,
  ) {}

  async scanCheckin(qrCode: string) {
    const cleanQr = qrCode?.trim();
    console.log('👉 QR sau trim:', JSON.stringify(cleanQr));
  
    const appointment = await this.appointmentRepo.findOne({
      where: { qrCode: cleanQr },
      relations: { patient: true, doctor: true },
    });
  
    if (!appointment) throw new NotFoundException('Không tìm thấy lịch hẹn');
    if (appointment.status === 'CHECKED_IN') throw new BadRequestException('Đã check-in rồi');

    appointment.status = 'CHECKED_IN' as any;
    await this.appointmentRepo.save(appointment);

    // Dùng new Visit() thay vì create() để tránh suy luận thành mảng
    const visit = new Visit();
    visit.id = randomUUID().replace(/-/g, '').slice(0, 26);
    visit.appointmentId = appointment.id;
    visit.patientId = appointment.patientId;
    visit.doctorId = appointment.doctorId;
    visit.status = VisitStatus.CHECKED_IN;
    visit.checkedInAt = new Date();
    await this.visitRepo.save(visit);

    visit.status = VisitStatus.WAITING_DOCTOR;
    await this.visitRepo.save(visit);

    const lastTicket = await this.queueRepo.findOne({
      where: { type: QueueType.DOCTOR },
      order: { number: 'DESC' },
    });
    const nextNumber = lastTicket ? lastTicket.number + 1 : 1;

    const ticket = new QueueTicket();
    ticket.id = randomUUID().replace(/-/g, '').slice(0, 26);
    ticket.visitId = visit.id;
    ticket.type = QueueType.DOCTOR;
    ticket.number = nextNumber;
    ticket.status = QueueStatus.WAITING;
    await this.queueRepo.save(ticket);

    return { message: 'Check-in thành công', visit, ticket };
  }

  async payAndEnqueue(visitId: string, dto: any) {
    const visit = await this.visitRepo.findOne({ where: { id: visitId } });
    if (!visit) throw new NotFoundException('Không tìm thấy ca khám');

    const invoice = new Invoice();
    invoice.id = randomUUID().replace(/-/g, '').slice(0, 26);
    invoice.visitId = visit.id;
    invoice.type = 'CONSULT' as any;
    invoice.amount = dto.amount;
    invoice.method = dto.method;
    invoice.status = 'PAID' as any;
    invoice.paidAt = new Date();
    invoice.note = dto.note;
    await this.invoiceRepo.save(invoice);

    visit.status = VisitStatus.WAITING_DOCTOR;
    await this.visitRepo.save(visit);

    const lastTicket = await this.queueRepo.findOne({
      where: { type: QueueType.DOCTOR },
      order: { number: 'DESC' },
    });
    const nextNumber = lastTicket ? lastTicket.number + 1 : 1;

    const ticket = new QueueTicket();
    ticket.id = randomUUID().replace(/-/g, '').slice(0, 26);
    ticket.visitId = visit.id;
    ticket.type = QueueType.DOCTOR;
    ticket.number = nextNumber;
    ticket.status = QueueStatus.WAITING;
    await this.queueRepo.save(ticket);

    return { message: 'Thanh toán và xếp hàng thành công', invoice, ticket };
  }

  async getQueue() {
    return this.queueRepo.find({
      where: { type: QueueType.DOCTOR, status: QueueStatus.WAITING },
      relations: { visit: { patient: true } },
      order: { number: 'ASC' },
    });
  }
}