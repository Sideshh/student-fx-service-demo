import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { AbstractEntity } from '../../common/classes';
import { Branch } from '../../branches/entities';
import { User } from '../../users/entities';
import { TransferRequest } from '../../transfer-requests/entities';

@Entity()
export class Student extends AbstractEntity<Student> {
  @Column({ type: 'varchar' })
  fullName: string;

  @Column({ type: 'varchar', unique: true })
  nic: string;

  @Column({ type: 'varchar', unique: true })
  accountNumber: string;

  @Column({ type: 'varchar' })
  universityName: string;

  @Column({ type: 'varchar' })
  universityAccountNumber: string;

  @Column({ type: 'varchar', nullable: true })
  course?: string;

  @Column({ type: 'double precision' })
  currentAccountBalance: number;

  @Column({ type: 'varchar' })
  cribRating: string;

  @Column({ type: 'double precision' })
  eligibleTotalAmount: number;

  @Column({ type: 'double precision', default: 0 })
  amountTransferredSoFar: number;

  @Column({ type: 'bool', default: true })
  active: boolean;

  @ManyToOne(() => Branch, (branch) => branch.students)
  branch: Branch;

  @OneToOne(() => User, (user) => user.student)
  @JoinColumn()
  user: User;

  @OneToMany(
    () => TransferRequest,
    (transferRequest) => transferRequest.student,
  )
  transferRequests: TransferRequest[];
}
