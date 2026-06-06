import { Column, Entity, OneToMany } from 'typeorm';
import { AbstractEntity } from '../../common/classes';
import { User } from '../../users/entities';
import { Student } from '../../students/entities';
import { TransferRequest } from '../../transfer-requests/entities';

@Entity()
export class Branch extends AbstractEntity<Branch> {
  @Column({ type: 'varchar', unique: true })
  branchName: string;

  @Column({ type: 'varchar', unique: true })
  code: string;

  @Column({ type: 'varchar' })
  region: string;

  @OneToMany(() => User, (user) => user.branch)
  users: User[];

  @OneToMany(() => Student, (student) => student.branch)
  students: Student[];

  @OneToMany(() => TransferRequest, (transferRequest) => transferRequest.branch)
  transferRequests: TransferRequest[];
}
