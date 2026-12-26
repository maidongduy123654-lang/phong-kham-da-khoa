import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, MoreThanOrEqual } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { User, Doctor, Specialty, Schedule } from '../entities';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Specialty) private specialtyRepo: Repository<Specialty>,
    @InjectRepository(Schedule) private scheduleRepo: Repository<Schedule>,
    private dataSource: DataSource,
  ) {}

  async createUser(dto: any) {
    const exists = await this.userRepo.findOne({ where: { username: dto.username } });
    if (exists) throw new ConflictException('Username đã tồn tại');

    const hash = await bcrypt.hash(dto.password, 10);
    const userId = randomUUID().replace(/-/g, '').slice(0, 26);

    return this.dataSource.transaction(async (manager) => {
      const user = manager.create(User, {
        id: userId,
        username: dto.username,
        passwordHash: hash,
        role: dto.role,
        isActive: true,
      } as any);
      await manager.save(user);

      if (dto.role === Role.DOCTOR) {
        let specialtyId = dto.specialtyId;
        if (!specialtyId) {
          const spec = await this.specialtyRepo.findOne({ where: {} });
          specialtyId = spec?.id;
        }
        const doctor = manager.create(Doctor, {
          id: randomUUID().replace(/-/g, '').slice(0, 26),
          userId,
          fullName: dto.fullName,
          specialtyId,
        } as any);
        await manager.save(doctor);
      }

      return { message: 'Tạo tài khoản thành công', userId };
    });
  }

  async getSpecialties() {
    return this.specialtyRepo.find();
  }

  async getAllSchedules() {
    return this.scheduleRepo.find({
      relations: { doctor: true } as any,
      order: { date: 'DESC', startTime: 'ASC' },
    });
  }

  async getDashboardMetrics() {
    const visitRepo = this.dataSource.getRepository('Visit');
    const queueRepo = this.dataSource.getRepository('QueueTicket');

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalVisits = await visitRepo.count({
      where: { createdAt: MoreThanOrEqual(today) } as any,
    });
    const waiting = await queueRepo.count({ where: { status: 'WAITING' } as any });
    const completed = await visitRepo.count({ where: { status: 'COMPLETED' } as any });

    return {
      date: today.toISOString().split('T')[0],
      totalVisits,
      waiting,
      completed,
    };
  }

  async getDrugs() {
    return this.dataSource.getRepository('Drug').find({ order: { name: 'ASC' } });
  }

  async createDrug(dto: any) {
    const repo = this.dataSource.getRepository('Drug');
    const drug = repo.create({
      id: randomUUID().replace(/-/g, '').slice(0, 26),
      name: dto.name,
      unit: dto.unit,
      price: dto.price,
      stock: dto.stock || 0,
      contraindications: dto.contraindications || [],
      isActive: true,
    } as any);
    return repo.save(drug);
  }

  async updateDrug(id: string, dto: any) {
    const repo = this.dataSource.getRepository('Drug');
    await repo.update(id, dto as any);
    return repo.findOne({ where: { id } });
  }

  async deleteDrug(id: string) {
    const repo = this.dataSource.getRepository('Drug');
    await repo.update(id, { isActive: false } as any);
    return { message: 'Đã xóa thuốc' };
  }
}