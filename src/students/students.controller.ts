import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators';
import { ROLE } from '../common/enums';
import { AuthGuard, RolesGuard } from '../common/guards';
import { StudentsService } from './students.service';

@Controller('students')
@ApiTags('Students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get('dashboard')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.STUDENT)
  @ApiBearerAuth('accessToken')
  getDashboard() {
    return this.studentsService.getLoggedStudentDashboard();
  }
}
