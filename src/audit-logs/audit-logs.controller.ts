import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../common/guards';
import { AuditLogsService } from './audit-logs.service';

@Controller('audit-logs')
@ApiTags('Audit Logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get('request/:requestId')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('accessToken')
  getRequestAuditLogs(@Param('requestId') requestId: string) {
    return this.auditLogsService.getRequestAuditLogs(requestId);
  }
}
