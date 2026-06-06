import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuditLog } from '../audit-logs/entities';
import { Branch } from '../branches/entities';
import { BranchesService } from '../branches/branches.service';
import { AUDIT_ACTION, ROLE, TRANSFER_REQUEST_STATUS } from '../common/enums';
import { SystemConfigs } from '../common/configs';
import { Student } from '../students/entities';
import { StudentsService } from '../students/students.service';
import { TransferRequest } from '../transfer-requests/entities';
import { User } from '../users/entities';
import { UsersService } from '../users/users.service';

@Injectable()
export class SeedsService implements OnModuleInit {
  constructor(
    @InjectRepository(Branch)
    private readonly branchesRepo: Repository<Branch>,
    @InjectRepository(AuditLog)
    private readonly auditLogsRepo: Repository<AuditLog>,
    @InjectRepository(Student)
    private readonly studentsRepo: Repository<Student>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(TransferRequest)
    private readonly transferRequestsRepo: Repository<TransferRequest>,
    private readonly branchesService: BranchesService,
    private readonly studentsService: StudentsService,
    private readonly usersService: UsersService,
    private readonly auditLogsService: AuditLogsService,
    private readonly systemConfigs: SystemConfigs,
  ) {}

  async onModuleInit() {
    await this.seed();
  }

  async seed() {
    const branches = await this.seedBranches();
    const users = await this.seedUsers(branches);
    await this.seedStudents(branches, users);
    await this.cleanupObsoleteDemoData();
    await this.resetDemoTransferRequests();
    await this.seedTransferRequests(users);
  }

  private async seedBranches() {
    const branches = [
      { branchName: 'Borella', code: 'BOR', region: 'Colombo' },
      { branchName: 'Colombo Main', code: 'CMB', region: 'Colombo' },
      { branchName: 'Wellawatte', code: 'WEL', region: 'Colombo' },
    ];

    const createdBranches: Branch[] = [];

    for (const branch of branches) {
      createdBranches.push(await this.branchesService.createBranch(branch));
    }

    return createdBranches;
  }

  private async seedUsers(branches: Branch[]) {
    const password = await bcrypt.hash(
      'password',
      this.systemConfigs.bcryptSalt,
    );
    const borella = branches.find((branch) => branch.branchName === 'Borella');
    const colomboMain = branches.find(
      (branch) => branch.branchName === 'Colombo Main',
    );
    const wellawatte = branches.find(
      (branch) => branch.branchName === 'Wellawatte',
    );

    const demoUsers: Array<{
      firstName: string;
      lastName: string;
      username: string;
      role: ROLE;
      branch?: Branch;
      region?: string;
    }> = [
      {
        firstName: 'Nithu',
        lastName: '',
        username: 'st_nithu',
        role: ROLE.STUDENT,
      },
      {
        firstName: 'Dhana',
        lastName: '',
        username: 'st_dhana',
        role: ROLE.STUDENT,
      },
      {
        firstName: 'Sidesh',
        lastName: '',
        username: 'st_sidesh',
        role: ROLE.STUDENT,
      },
      {
        firstName: 'Sandani',
        lastName: '',
        username: 'st_sandani',
        role: ROLE.STUDENT,
      },
      {
        firstName: 'Anushka',
        lastName: '',
        username: 'st_anushka',
        role: ROLE.STUDENT,
      },
      {
        firstName: 'Borella',
        lastName: 'Branch Manager',
        username: 'bm_borella',
        role: ROLE.BRANCH_MANAGER,
        branch: borella,
      },
      {
        firstName: 'Colombo Main',
        lastName: 'Branch Manager',
        username: 'bm_colombo',
        role: ROLE.BRANCH_MANAGER,
        branch: colomboMain,
      },
      {
        firstName: 'Wellawatte',
        lastName: 'Branch Manager',
        username: 'bm_wellawatte',
        role: ROLE.BRANCH_MANAGER,
        branch: wellawatte,
      },
      {
        firstName: 'Colombo',
        lastName: 'Regional Manager',
        username: 'rm_colombo',
        role: ROLE.REGIONAL_MANAGER,
        region: 'Colombo',
      },
    ];

    const users: User[] = [];

    for (const demoUser of demoUsers) {
      let user = await this.usersRepo.findOne({
        where: { username: demoUser.username },
        relations: { branch: true },
      });

      if (!user) {
        user = await this.usersService.createUser({
          firstName: demoUser.firstName,
          lastName: demoUser.lastName,
          username: demoUser.username,
          password,
          role: demoUser.role,
          active: true,
        });
      }

      user.branch = demoUser.branch;
      user.region = demoUser.region;
      user.active = true;
      user.password = password;

      users.push(await this.usersRepo.save(user));
    }

    return users;
  }

  private async seedStudents(branches: Branch[], users: User[]) {
    const students = [
      {
        username: 'st_nithu',
        fullName: 'Nithu',
        nic: '200012345678',
        accountNumber: '1234567890',
        universityName: 'University of Melbourne',
        universityAccountNumber: 'UOM-2025-001',
        course: 'Bachelor of Information Technology',
        currentAccountBalance: 350000,
        cribRating: 'A',
        eligibleTotalAmount: 1200000,
        amountTransferredSoFar: 400000,
        branchName: 'Borella',
      },
      {
        username: 'st_dhana',
        fullName: 'Dhana',
        nic: '200112345679',
        accountNumber: '1234567891',
        universityName: 'Monash University',
        universityAccountNumber: 'MON-2025-002',
        course: 'Bachelor of Commerce',
        currentAccountBalance: 650000,
        cribRating: 'A',
        eligibleTotalAmount: 1500000,
        amountTransferredSoFar: 250000,
        branchName: 'Borella',
      },
      {
        username: 'st_sidesh',
        fullName: 'Sidesh',
        nic: '200212345670',
        accountNumber: '1234567892',
        universityName: 'University of Sydney',
        universityAccountNumber: 'USYD-2025-003',
        course: 'Bachelor of Engineering',
        currentAccountBalance: 450000,
        cribRating: 'B',
        eligibleTotalAmount: 1000000,
        amountTransferredSoFar: 350000,
        branchName: 'Colombo Main',
      },
      {
        username: 'st_sandani',
        fullName: 'Sandani',
        nic: '200312345671',
        accountNumber: '1234567893',
        universityName: 'University of Queensland',
        universityAccountNumber: 'UQ-2025-004',
        course: 'Master of Data Science',
        currentAccountBalance: 550000,
        cribRating: 'A',
        eligibleTotalAmount: 1400000,
        amountTransferredSoFar: 900000,
        branchName: 'Colombo Main',
      },
      {
        username: 'st_anushka',
        fullName: 'Anushka',
        nic: '200412345672',
        accountNumber: '1234567894',
        universityName: 'Deakin University',
        universityAccountNumber: 'DEAKIN-2025-005',
        course: 'Bachelor of Nursing',
        currentAccountBalance: 300000,
        cribRating: 'A',
        eligibleTotalAmount: 800000,
        amountTransferredSoFar: 200000,
        branchName: 'Wellawatte',
      },
    ];

    for (const student of students) {
      const branch = branches.find(
        (item) => item.branchName === student.branchName,
      );
      const user = users.find((item) => item.username === student.username);

      if (!branch || !user) {
        continue;
      }

      const existingStudent = await this.studentsRepo.findOne({
        where: [{ nic: student.nic }, { user: { id: user.id } }],
        relations: { branch: true, user: true },
      });

      if (existingStudent) {
        existingStudent.fullName = student.fullName;
        existingStudent.accountNumber = student.accountNumber;
        existingStudent.universityName = student.universityName;
        existingStudent.universityAccountNumber =
          student.universityAccountNumber;
        existingStudent.course = student.course;
        existingStudent.currentAccountBalance = student.currentAccountBalance;
        existingStudent.cribRating = student.cribRating;
        existingStudent.eligibleTotalAmount = student.eligibleTotalAmount;
        existingStudent.amountTransferredSoFar = student.amountTransferredSoFar;
        existingStudent.active = true;
        existingStudent.branch = branch;
        existingStudent.user = user;

        await this.studentsRepo.save(existingStudent);
        continue;
      }

      await this.studentsService.createStudent({
        fullName: student.fullName,
        nic: student.nic,
        accountNumber: student.accountNumber,
        universityName: student.universityName,
        universityAccountNumber: student.universityAccountNumber,
        course: student.course,
        currentAccountBalance: student.currentAccountBalance,
        cribRating: student.cribRating,
        eligibleTotalAmount: student.eligibleTotalAmount,
        amountTransferredSoFar: student.amountTransferredSoFar,
        active: true,
        branchId: branch.id,
        userId: user.id,
      });
    }
  }

  private async cleanupObsoleteDemoData() {
    const obsoleteUser = await this.usersRepo.findOne({
      where: { username: 'st_limit_case' },
      relations: { student: true },
    });

    if (!obsoleteUser) {
      return;
    }

    if (obsoleteUser.student) {
      await this.deleteTransferRequestsForStudentIds([obsoleteUser.student.id]);
      await this.studentsRepo.remove(obsoleteUser.student);
    }

    await this.usersRepo.remove(obsoleteUser);
  }

  private async resetDemoTransferRequests() {
    const demoStudents = await this.studentsRepo.find({
      where: [
        { user: { username: 'st_nithu' } },
        { user: { username: 'st_dhana' } },
        { user: { username: 'st_sidesh' } },
        { user: { username: 'st_sandani' } },
        { user: { username: 'st_anushka' } },
      ],
      relations: { user: true },
    });

    await this.deleteTransferRequestsForStudentIds(
      demoStudents.map((student) => student.id),
    );
  }

  private async deleteTransferRequestsForStudentIds(studentIds: string[]) {
    if (!studentIds.length) {
      return;
    }

    const transferRequests = await this.transferRequestsRepo.find({
      where: studentIds.map((studentId) => ({
        student: { id: studentId },
      })),
    });

    if (!transferRequests.length) {
      return;
    }

    const transferRequestIds = transferRequests.map(
      (transferRequest) => transferRequest.id,
    );

    const auditLogs = await this.auditLogsRepo.find({
      where: transferRequestIds.map((transferRequestId) => ({
        transferRequest: { id: transferRequestId },
      })),
    });

    if (auditLogs.length) {
      await this.auditLogsRepo.remove(auditLogs);
    }

    await this.transferRequestsRepo.remove(transferRequests);
  }

  private async seedTransferRequests(users: User[]) {
    const students = await this.studentsRepo.find({
      relations: { branch: true, user: true },
    });

    const branchManagerByUsername = (username: string) =>
      users.find((user) => user.username === username);
    const regionalManager = users.find(
      (user) => user.username === 'rm_colombo',
    );

    const requestInputs = [
      {
        username: 'st_nithu',
        requestedAmount: 250000,
        purpose: 'Semester Fee',
        universityName: 'University of Melbourne',
        universityAccountNumber: 'UOM-2025-001',
        status: TRANSFER_REQUEST_STATUS.PENDING_BRANCH_APPROVAL,
      },
      {
        username: 'st_dhana',
        requestedAmount: 175000,
        purpose: 'Accommodation',
        universityName: 'Monash University',
        universityAccountNumber: 'MON-2025-002',
        status: TRANSFER_REQUEST_STATUS.PENDING_REGIONAL_APPROVAL,
        branchManagerUsername: 'bm_borella',
        branchManagerComment:
          'Verified student documents and fee requirements.',
      },
      {
        username: 'st_sidesh',
        requestedAmount: 120000,
        purpose: 'Books and Materials',
        universityName: 'University of Sydney',
        universityAccountNumber: 'USYD-2025-003',
        status: TRANSFER_REQUEST_STATUS.REJECTED,
        branchManagerUsername: 'bm_colombo',
        branchManagerComment: 'Supporting documents incomplete.',
      },
      {
        username: 'st_sandani',
        requestedAmount: 300000,
        purpose: 'Semester Fee',
        universityName: 'University of Queensland',
        universityAccountNumber: 'UQ-2025-004',
        status: TRANSFER_REQUEST_STATUS.COMPLETED,
        branchManagerUsername: 'bm_colombo',
        regionalManagerComment: 'Approved for transfer.',
        branchManagerComment: 'Verified student documents.',
      },
      {
        username: 'st_anushka',
        requestedAmount: 450000,
        purpose: 'Accommodation',
        universityName: 'Deakin University',
        universityAccountNumber: 'DEAKIN-2025-005',
        status: TRANSFER_REQUEST_STATUS.REJECTED,
        branchManagerUsername: 'bm_wellawatte',
        branchManagerComment: 'Verified and approved.',
        regionalManagerComment: 'Transfer exceeds approved allocation.',
        regionalRejected: true,
      },
    ];

    for (const input of requestInputs) {
      const student = students.find(
        (item) => item.user.username === input.username,
      );

      if (!student) {
        continue;
      }

      const transferRequest: TransferRequest =
        await this.transferRequestsRepo.save(
          this.transferRequestsRepo.create({
            student,
            branch: student.branch,
            requestedAmount: input.requestedAmount,
            purpose: input.purpose,
            universityName: input.universityName,
            universityAccountNumber: input.universityAccountNumber,
            status: input.status,
            branchManagerComment: input.branchManagerComment,
            regionalManagerComment: input.regionalManagerComment,
            approvedDate:
              input.status === TRANSFER_REQUEST_STATUS.PENDING_BRANCH_APPROVAL
                ? undefined
                : new Date(),
          }),
        );

      await this.auditLogsService.createAuditLog({
        transferRequest,
        user: student.user,
        action: AUDIT_ACTION.REQUEST_CREATED,
      });

      if (input.branchManagerUsername) {
        const branchManager = branchManagerByUsername(
          input.branchManagerUsername,
        );

        if (branchManager) {
          await this.auditLogsService.createAuditLog({
            transferRequest,
            user: branchManager,
            action:
              input.status === TRANSFER_REQUEST_STATUS.REJECTED &&
              !input.regionalRejected
                ? AUDIT_ACTION.BRANCH_REJECTED
                : AUDIT_ACTION.BRANCH_APPROVED,
          });
        }
      }

      if (
        input.status === TRANSFER_REQUEST_STATUS.REJECTED &&
        input.regionalRejected &&
        regionalManager
      ) {
        await this.auditLogsService.createAuditLog({
          transferRequest,
          user: regionalManager,
          action: AUDIT_ACTION.REGIONAL_REJECTED,
        });
      }

      if (
        input.status === TRANSFER_REQUEST_STATUS.PENDING_REGIONAL_APPROVAL &&
        !input.regionalRejected
      ) {
        continue;
      }

      if (
        input.status === TRANSFER_REQUEST_STATUS.COMPLETED &&
        regionalManager
      ) {
        await this.auditLogsService.createAuditLog({
          transferRequest,
          user: regionalManager,
          action: AUDIT_ACTION.REGIONAL_APPROVED,
        });
        await this.auditLogsService.createAuditLog({
          transferRequest,
          user: regionalManager,
          action: AUDIT_ACTION.TRANSFER_COMPLETED,
        });
      }
    }
  }
}
