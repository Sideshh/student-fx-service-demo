import { Column, Entity, ManyToOne } from 'typeorm';
import { AbstractEntity } from '../../common/classes';
import { AUDIT_ACTION } from '../../common/enums';
import { TransferRequest } from '../../transfer-requests/entities';
import { User } from '../../users/entities';

@Entity()
export class AuditLog extends AbstractEntity<AuditLog> {
  @Column({ type: 'enum', enum: AUDIT_ACTION })
  action: AUDIT_ACTION;

  @ManyToOne(() => TransferRequest, (transferRequest) => transferRequest.auditLogs)
  transferRequest: TransferRequest;

  @ManyToOne(() => User, (user) => user.auditLogs)
  user: User;
}
