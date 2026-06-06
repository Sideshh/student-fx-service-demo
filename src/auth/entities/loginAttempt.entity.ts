import { Column, Entity } from 'typeorm';
import { AbstractEntity } from '../../common/classes';

@Entity()
export class LoginAttempt extends AbstractEntity<LoginAttempt> {
  @Column({ type: 'varchar' })
  username: string;

  @Column({ type: 'int', nullable: true })
  retryCount: number;
}
