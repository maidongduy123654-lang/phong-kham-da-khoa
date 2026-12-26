import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { randomUUID } from 'crypto';
import {
  Visit, QueueTicket, QueueStatus, ClinicalNote, LabOrder,
  LabOrderStatus, Prescription, PrescriptionItem, VisitStatus,
} from '../entities';

@Injectable()
export class DoctorService {
  constructor(
    @InjectRepository(Visit) private visitRepo: Repository<Visit>,
    @InjectRepository(QueueTicket) private queueRepo: Repository<QueueTicket>,
    @InjectRepository(ClinicalNote) private clinicalRepo: Repository<ClinicalNote>,
    @InjectRepository(LabOrder) private labRepo: Repository<LabOrder>,
    @InjectRepository(Prescription) private presRepo: Repository<Prescription>,
    @InjectRepository(PrescriptionItem) private presItemRepo: Repository<PrescriptionItem>,
  ) {}

  async getQueue(userId: string) {
    const doctorRepo = this.visitRepo.manager.getRepository('Doctor');
    const doctor = await doctorRepo.findOne({ where: { userId } }) as any;
    if (!doctor) return [];

    return this.queueRepo.find({
      where: {
        status: In([QueueStatus.WAITING, QueueStatus.CALLED]),
        visit: { doctorId: doctor.id } as any,
      },
      relations: { visit: { patient: true } } as any,
      order: { number: 'ASC' },
    });
  }

  async callPatient(ticketId: string) {
    const ticket = await this.queueRepo.findOne({
      where: { id: ticketId },
      relations: { visit: true } as any,
    });
    if (!ticket) throw new NotFoundException('Không tìm thấy vé');

    ticket.status = QueueStatus.CALLED;
    ticket.calledAt = new Date();
    await this.queueRepo.save(ticket);

    const visit = ticket.visit;
    visit.status = VisitStatus.IN_CONSULTATION;
    visit.startedAt = new Date();
    await this.visitRepo.save(visit);

    return { message: 'Đã gọi bệnh nhân', ticket };
  }

  async saveClinicalNote(visitId: string, dto: any) {
    let note = await this.clinicalRepo.findOne({ where: { visitId } });
    if (!note) {
      note = new ClinicalNote();
      note.id = randomUUID().replace(/-/g, '').slice(0, 26);
      note.visitId = visitId;
    }
    Object.assign(note, dto);
    return this.clinicalRepo.save(note);
  }

  async createLabOrder(visitId: string, dto: any) {
    const labOrder = this.labRepo.create({
      id: randomUUID().replace(/-/g, '').slice(0, 26),
      visitId,
      items: dto.items,
      note: dto.note,
      status: LabOrderStatus.PENDING,
    } as any);
    await this.labRepo.save(labOrder);

    const visit = await this.visitRepo.findOne({ where: { id: visitId } });
    if (visit) {
      visit.status = VisitStatus.PENDING_LAB;
      await this.visitRepo.save(visit);
    }
    return labOrder;
  }

  async createPrescription(visitId: string, dto: any) {
    const visit = await this.visitRepo.findOne({
      where: { id: visitId },
      relations: { patient: true } as any,
    });
    if (!visit) throw new NotFoundException('Không tìm thấy ca khám');

    const warnings: any[] = [];
    const allergies: string[] = (visit.patient as any)?.allergies || [];

    if (dto.items && dto.items.length > 0) {
      const drugRepo = this.visitRepo.manager.getRepository('Drug');
      for (const item of dto.items) {
        const drug = await drugRepo.findOne({ where: { id: item.drugId } }) as any;
        if (!drug) {
          throw new BadRequestException(`Thuốc với ID ${item.drugId} không tồn tại`);
        }
        const contra: string[] = drug.contraindications || [];
        const matched = allergies.filter(a =>
          contra.some(c => c.toLowerCase().includes(a.toLowerCase()))
        );
        if (matched.length > 0) {
          warnings.push({
            type: 'ALLERGY',
            drugId: drug.id,
            drugName: drug.name,
            message: `Bệnh nhân dị ứng ${matched.join(', ')} — thuốc ${drug.name} có chống chỉ định`,
            severity: 'HIGH',
          });
        }
      }
    }

    const pres = new Prescription();
    pres.id = randomUUID().replace(/-/g, '').slice(0, 26);
    pres.visitId = visitId;
    pres.diagnosisIcd10 = dto.diagnosisIcd10;
    pres.advice = dto.advice;
    await this.presRepo.save(pres);

    if (dto.items && dto.items.length > 0) {
      const items = dto.items.map((item: any) => {
        const pi = new PrescriptionItem();
        pi.id = randomUUID().replace(/-/g, '').slice(0, 26);
        pi.prescriptionId = pres.id;
        pi.drugId = item.drugId;
        pi.dosage = item.dosage;
        pi.qty = item.qty;
        pi.days = item.days;
        return pi;
      });
      await this.presItemRepo.save(items);
    }

    return { prescription: pres, warnings };
  }

  async completeVisit(visitId: string) {
    const visit = await this.visitRepo.findOne({ where: { id: visitId } });
    if (!visit) throw new NotFoundException('Không tìm thấy ca khám');
  
    visit.status = VisitStatus.COMPLETED;
    visit.completedAt = new Date();
    await this.visitRepo.save(visit);
  
    // Cập nhật QueueTicket thành DONE để không hiện trong hàng chờ
    const tickets = await this.queueRepo.find({ where: { visitId } });
    for (const ticket of tickets) {
      ticket.status = QueueStatus.DONE;
      await this.queueRepo.save(ticket);
    }
  
    return { message: 'Đã hoàn thành ca khám', visit };
  }

  async createSchedule(userId: string, dto: any) {
    const doctorRepo = this.visitRepo.manager.getRepository('Doctor');
    const doctor = await doctorRepo.findOne({ where: { userId } }) as any;
    if (!doctor) throw new Error('Không tìm thấy hồ sơ bác sĩ cho tài khoản này!');

    const scheduleRepo = this.visitRepo.manager.getRepository('Schedule');
    const schedule = scheduleRepo.create({
      id: randomUUID().replace(/-/g, '').slice(0, 26),
      doctorId: doctor.id,
      date: dto.date,
      startTime: dto.startTime,
      endTime: dto.endTime,
      isBooked: false,
    } as any);
    await scheduleRepo.save(schedule);
    return { message: 'Tạo lịch thành công', schedule };
  }

  // Lấy danh sách thuốc đang active — cho dropdown kê đơn
  async getDrugs() {
    return this.visitRepo.manager.getRepository('Drug').find({
      where: { isActive: true } as any,
      order: { name: 'ASC' },
    });
  }
}