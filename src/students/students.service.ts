import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Branch } from '../branches/entities';
import { User } from '../users/entities';
import { UsersService } from '../users/users.service';
import { Student } from './entities';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentsRepo: Repository<Student>,
    @InjectRepository(Branch)
    private readonly branchesRepo: Repository<Branch>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly usersService: UsersService,
  ) {}

  async createStudent({
    fullName,
    nic,
    accountNumber,
    universityName,
    universityAccountNumber,
    course,
    currentAccountBalance,
    cribRating,
    eligibleTotalAmount,
    amountTransferredSoFar,
    active,
    branchId,
    userId,
  }: {
    fullName: string;
    nic: string;
    accountNumber: string;
    universityName: string;
    universityAccountNumber: string;
    course?: string;
    currentAccountBalance: number;
    cribRating: string;
    eligibleTotalAmount: number;
    amountTransferredSoFar: number;
    active: boolean;
    branchId: string;
    userId: string;
  }) {
    const existingStudent = await this.studentsRepo.findOneBy({ nic });

    if (existingStudent) {
      return existingStudent;
    }

    const branch = await this.branchesRepo.findOneBy({ id: branchId });
    const user = await this.usersRepo.findOneBy({ id: userId });

    if (!branch) throw new NotFoundException('Branch not found');
    if (!user) throw new NotFoundException('User not found');

    const tempStudent = this.studentsRepo.create({
      fullName,
      nic,
      accountNumber,
      universityName,
      universityAccountNumber,
      course,
      currentAccountBalance,
      cribRating,
      eligibleTotalAmount,
      amountTransferredSoFar,
      active,
      branch,
      user,
    });

    return this.studentsRepo.save(tempStudent);
  }

  async getStudentByUserId(userId: string) {
    const student = await this.studentsRepo.findOne({
      where: { user: { id: userId } },
      relations: { branch: true, user: true },
    });

    if (!student) throw new NotFoundException('Student not found');

    return student;
  }

  async getLoggedStudentDashboard() {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    const student = await this.getStudentByUserId(loggedUser.id);

    return {
      id: student.id,
      username: student.user.username,
      fullName: student.fullName,
      nic: student.nic,
      accountNumber: student.accountNumber,
      universityName: student.universityName,
      universityAccountNumber: student.universityAccountNumber,
      course: student.course,
      currentAccountBalance: student.currentAccountBalance,
      cribRating: student.cribRating,
      active: student.active,
      eligibleTotalAmount: student.eligibleTotalAmount,
      amountTransferredSoFar: student.amountTransferredSoFar,
      remainingTransferableAmount:
        student.eligibleTotalAmount - student.amountTransferredSoFar,
      branch: {
        id: student.branch.id,
        branchName: student.branch.branchName,
        code: student.branch.code,
        region: student.branch.region,
      },
    };
  }
}
