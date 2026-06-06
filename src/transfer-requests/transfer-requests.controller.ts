import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators';
import { ROLE } from '../common/enums';
import { AuthGuard, RolesGuard } from '../common/guards';
import {
  ChangeTransferRequestStatusDto,
  CreateTransferRequestDto,
} from './dtos';
import { TransferRequestsService } from './transfer-requests.service';

@Controller('transfer-requests')
@ApiTags('Transfer Requests')
export class TransferRequestsController {
  constructor(
    private readonly transferRequestsService: TransferRequestsService,
  ) {}

  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.STUDENT)
  @ApiBearerAuth('accessToken')
  createTransferRequest(@Body() dto: CreateTransferRequestDto) {
    return this.transferRequestsService.createTransferRequest(dto);
  }

  @Get('student')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.STUDENT)
  @ApiBearerAuth('accessToken')
  getStudentTransferRequests() {
    return this.transferRequestsService.getStudentTransferRequests();
  }

  @Get('branch')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.BRANCH_MANAGER)
  @ApiBearerAuth('accessToken')
  getBranchTransferRequests() {
    return this.transferRequestsService.getBranchTransferRequests();
  }

  @Get('regional')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.REGIONAL_MANAGER)
  @ApiBearerAuth('accessToken')
  getRegionalTransferRequests() {
    return this.transferRequestsService.getRegionalTransferRequests();
  }

  @Get('regional/reporting')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.REGIONAL_MANAGER)
  @ApiBearerAuth('accessToken')
  getRegionalReporting() {
    return this.transferRequestsService.getRegionalReporting();
  }

  @Patch(':id/branch-status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.BRANCH_MANAGER)
  @ApiBearerAuth('accessToken')
  changeBranchStatus(
    @Param('id') id: string,
    @Body() dto: ChangeTransferRequestStatusDto,
  ) {
    return this.transferRequestsService.changeBranchStatus(id, dto);
  }

  @Patch(':id/regional-status')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.REGIONAL_MANAGER)
  @ApiBearerAuth('accessToken')
  changeRegionalStatus(
    @Param('id') id: string,
    @Body() dto: ChangeTransferRequestStatusDto,
  ) {
    return this.transferRequestsService.changeRegionalStatus(id, dto);
  }
}
