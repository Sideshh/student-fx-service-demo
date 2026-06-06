import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AUDIT_ACTION } from '../common/enums';
import { TransferRequest } from '../transfer-requests/entities';
import { User } from '../users/entities';
import { AuditLog } from './entities';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogsRepo: Repository<AuditLog>,
  ) {}

  async createAuditLog({
    transferRequest,
    user,
    action,
  }: {
    transferRequest: TransferRequest;
    user: User;
    action: AUDIT_ACTION;
  }) {
    return this.auditLogsRepo.save(
      this.auditLogsRepo.create({
        transferRequest,
        user,
        action,
      }),
    );
  }

  async getRequestAuditLogs(requestId: string) {
    const auditLogs = await this.auditLogsRepo.find({
      where: { transferRequest: { id: requestId } },
      relations: {
        user: true,
      },
      order: {
        createdAt: 'ASC',
      },
    });

    return auditLogs.map((auditLog) => ({
      id: auditLog.id,
      action: auditLog.action,
      createdAt: auditLog.createdAt,
      updatedAt: auditLog.updatedAt,
      user: auditLog.user
        ? {
            id: auditLog.user.id,
            firstName: auditLog.user.firstName,
            lastName: auditLog.user.lastName,
            username: auditLog.user.username,
            role: auditLog.user.role,
          }
        : null,
    }));
  }
}
