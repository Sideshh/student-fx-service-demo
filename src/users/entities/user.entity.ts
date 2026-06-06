import { Column, Entity, ManyToOne, OneToMany, OneToOne } from 'typeorm';
import { AbstractEntity } from '../../common/classes';
import { ROLE } from '../../common/enums';
import { Branch } from '../../branches/entities';
import { Student } from '../../students/entities';
import { AuditLog } from '../../audit-logs/entities';

@Entity()
export class User extends AbstractEntity<User> {
  @Column({ type: 'varchar' })
  firstName: string;

  @Column({ type: 'varchar' })
  lastName: string;

  @Column({ type: 'varchar', unique: true })
  username: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'enum', enum: ROLE })
  role: ROLE;

  @Column({ type: 'bool', default: true })
  active: boolean;

  @ManyToOne(() => Branch, (branch) => branch.users, { nullable: true })
  branch?: Branch;

  @Column({ type: 'varchar', nullable: true })
  region?: string;

  @OneToOne(() => Student, (student) => student.user)
  student: Student;

  @OneToMany(() => AuditLog, (auditLog) => auditLog.user)
  auditLogs: AuditLog[];
}
