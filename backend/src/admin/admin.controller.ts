import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateUserDto } from './dto/create-user.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('users')
  createUser(@Body() dto: CreateUserDto) {
    return this.adminService.createUser(dto);
  }

  @Get('specialties')
  getSpecialties() {
    return this.adminService.getSpecialties();
  }

  @Get('schedules')
  getAllSchedules() {
    return this.adminService.getAllSchedules();
  }

  @Get('dashboard/metrics')
  getMetrics() {
    return this.adminService.getDashboardMetrics();
  }

  @Get('drugs')
  getDrugs() {
    return this.adminService.getDrugs();
  }

  @Post('drugs')
  createDrug(@Body() dto: any) {
    return this.adminService.createDrug(dto);
  }

  @Patch('drugs/:id')
  updateDrug(@Param('id') id: string, @Body() dto: any) {
    return this.adminService.updateDrug(id, dto);
  }

  @Delete('drugs/:id')
  deleteDrug(@Param('id') id: string) {
    return this.adminService.deleteDrug(id);
  }
}