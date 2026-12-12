import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from '../entities';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { username: dto.username } });
    if (!user) throw new UnauthorizedException('Sai username hoặc password');

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Sai username hoặc password');

    const token = this.jwtService.sign({
      sub: user.id,
      username: user.username,
      role: user.role,
    });
    
    let displayName = user.username;
    if (user.role === 'DOCTOR') {
      const doctor = await this.userRepo.manager.getRepository('Doctor').findOne({ where: { userId: user.id } }) as any;
      if (doctor) displayName = doctor.fullName;
    } 
    // THÊM ĐOẠN NÀY CHO BỆNH NHÂN
    else if (user.role === 'PATIENT') {
      const patient = await this.userRepo.manager.getRepository('Patient').findOne({ where: { userId: user.id } }) as any;
      if (patient) displayName = patient.fullName;
    }
    else if (user.role === 'RECEPTIONIST') {
      displayName = 'Lễ tân';
    } else if (user.role === 'ADMIN') {
      displayName = 'Quản trị viên';
    }

    return {
      access_token: token,
      user: { 
        id: user.id, 
        username: user.username, 
        role: user.role,
        displayName: displayName 
      },
    };
  }
}