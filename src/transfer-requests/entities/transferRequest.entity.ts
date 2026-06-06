import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { AbstractEntity } from '../../common/classes';
import { TRANSFER_REQUEST_STATUS } from '../../common/enums';
import { Branch } from '../../branches/entities';
import { Student } from '../../students/entities';
import { AuditLog } from '../../audit-logs/entities';

@Entity()
export class TransferRequest extends AbstractEntity<TransferRequest> {
  @ManyToOne(() => Student, (student) => student.transferRequests)
  student: Student;

  @ManyToOne(() => Branch, (branch) => branch.transferRequests)
  branch: Branch;

  @Column({ type: 'double precision' })
  requestedAmount: number;

  @Column({ type: 'varchar' })
  purpose: string;

  @Column({ type: 'varchar' })
  universityName: string;

  @Column({ type: 'varchar' })
  universityAccountNumber: string;

  @Column({ type: 'enum', enum: TRANSFER_REQUEST_STATUS })
  status: TRANSFER_REQUEST_STATUS;

  @Column({ type: 'text', nullable: true })
  branchManagerComment?: string;

  @Column({ type: 'text', nullable: true })
  regionalManagerComment?: string;

  @Column({
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  requestedDate: Date;

  @Column({ type: 'timestamptz', nullable: true })
  approvedDate?: Date;

  @OneToMany(() => AuditLog, (auditLog) => auditLog.transferRequest)
  auditLogs: AuditLog[];
}
