import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ROLE } from '../common/enums';
import { User } from './entities';

@Injectable()
export class UsersService {
  private loggedUser: User | null = null;

  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  setLoggedUser(user: User) {
    this.loggedUser = user;
  }

  getLoggedUser() {
    return this.loggedUser;
  }

  async createUser({
    firstName,
    lastName,
    username,
    password,
    role,
    active = true,
  }: {
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    role: ROLE;
    active?: boolean;
  }) {
    const existingUser = await this.usersRepo.findOneBy({ username });

    if (existingUser) {
      throw new BadGatewayException('Username already exists');
    }

    const tempUser = this.usersRepo.create({
      firstName,
      lastName,
      username,
      password,
      role,
      active,
    });

    return this.usersRepo.save(tempUser);
  }

  async findByUsername(username: string) {
    return this.usersRepo.findOneBy({ username });
  }

  async getUserById(id: string) {
    const user = await this.usersRepo.findOneBy({ id });

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async getUsers() {
    return this.usersRepo.find({
      order: {
        createdAt: 'DESC',
      },
    });
  }
}
