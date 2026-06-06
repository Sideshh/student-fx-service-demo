import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AUDIT_ACTION, ROLE, TRANSFER_REQUEST_STATUS } from '../common/enums';
import { Student } from '../students/entities';
import { StudentsService } from '../students/students.service';
import { User } from '../users/entities';
import { UsersService } from '../users/users.service';
import {
  ChangeTransferRequestStatusDto,
  CreateTransferRequestDto,
} from './dtos';
import { TransferRequest } from './entities';

type RegionalReportingResponse = {
  summary: {
    totalTransfers: number;
    totalApproved: number;
    totalRejected: number;
    approvalRate: number;
    approvedToday: number;
    rejectedToday: number;
  };
  transfersByBranch: Array<{
    branchId: string;
    branchName: string;
    total: number;
  }>;
  transfersByUniversity: Array<{
    universityName: string;
    total: number;
  }>;
  approvalRates: Array<{
    name: string;
    value: number;
  }>;
  transferVolume: Array<{
    month: string;
    amount: number;
  }>;
};

@Injectable()
export class TransferRequestsService {
  constructor(
    @InjectRepository(TransferRequest)
    private readonly transferRequestsRepo: Repository<TransferRequest>,
    @InjectRepository(Student)
    private readonly studentsRepo: Repository<Student>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    private readonly studentsService: StudentsService,
    private readonly usersService: UsersService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async createTransferRequest({
    requestedAmount,
    purpose,
    universityName,
    universityAccountNumber,
  }: CreateTransferRequestDto) {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    const student = await this.studentsService.getStudentByUserId(loggedUser.id);

    this.validateStudentRequest(student, requestedAmount);

    let transferRequest = this.transferRequestsRepo.create({
      student,
      branch: student.branch,
      requestedAmount,
      purpose,
      universityName,
      universityAccountNumber,
      status: TRANSFER_REQUEST_STATUS.PENDING_BRANCH_APPROVAL,
    });

    transferRequest = await this.transferRequestsRepo.save(transferRequest);

    await this.auditLogsService.createAuditLog({
      transferRequest,
      user: loggedUser,
      action: AUDIT_ACTION.REQUEST_CREATED,
    });

    const savedTransferRequest = await this.transferRequestsRepo.findOneBy({
      id: transferRequest.id,
    });

    if (!savedTransferRequest) {
      throw new NotFoundException('Transfer request not found');
    }

    return savedTransferRequest;
  }

  async getStudentTransferRequests() {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    const student = await this.studentsService.getStudentByUserId(loggedUser.id);

    return this.transferRequestsRepo.find({
      where: { student: { id: student.id } },
      order: { requestedDate: 'DESC' },
    });
  }

  async getBranchTransferRequests() {
    const loggedUser = await this.getLoggedUserWithBranch();

    return this.transferRequestsRepo.find({
      where: { branch: { id: loggedUser.branch?.id } },
      relations: { student: true, branch: true },
      order: { requestedDate: 'DESC' },
    });
  }

  async getRegionalTransferRequests() {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    return this.transferRequestsRepo.find({
      where: {
        branch: { region: loggedUser.region },
        status: TRANSFER_REQUEST_STATUS.PENDING_REGIONAL_APPROVAL,
      },
      relations: { student: true, branch: true },
      order: { requestedDate: 'DESC' },
    });
  }

  async getRegionalReporting(): Promise<RegionalReportingResponse> {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    const regionalRequests = await this.transferRequestsRepo.find({
      where: {
        branch: { region: loggedUser.region },
      },
      relations: { branch: true, student: true },
      order: { requestedDate: 'ASC' },
    });

    const totalTransfers = regionalRequests.length;
    const totalApproved = regionalRequests.filter(
      (request) => request.status === TRANSFER_REQUEST_STATUS.COMPLETED,
    ).length;
    const totalRejected = regionalRequests.filter(
      (request) => request.status === TRANSFER_REQUEST_STATUS.REJECTED,
    ).length;
    const today = new Date().toISOString().slice(0, 10);
    const approvedToday = regionalRequests.filter(
      (request) =>
        request.status === TRANSFER_REQUEST_STATUS.COMPLETED &&
        request.approvedDate?.toISOString().slice(0, 10) === today,
    ).length;
    const rejectedToday = regionalRequests.filter(
      (request) =>
        request.status === TRANSFER_REQUEST_STATUS.REJECTED &&
        request.approvedDate?.toISOString().slice(0, 10) === today,
    ).length;
    const decidedRequests = totalApproved + totalRejected;

    const branchTotals = new Map<
      string,
      { branchId: string; branchName: string; total: number }
    >();
    const universityTotals = new Map<string, { universityName: string; total: number }>();
    const monthlyVolume = new Map<string, number>();

    for (const request of regionalRequests) {
      const branchEntry = branchTotals.get(request.branch.id) ?? {
        branchId: request.branch.id,
        branchName: request.branch.branchName,
        total: 0,
      };
      branchEntry.total += 1;
      branchTotals.set(request.branch.id, branchEntry);

      const universityEntry = universityTotals.get(request.universityName) ?? {
        universityName: request.universityName,
        total: 0,
      };
      universityEntry.total += 1;
      universityTotals.set(request.universityName, universityEntry);

      if (request.status === TRANSFER_REQUEST_STATUS.COMPLETED) {
        const month = request.approvedDate
          ? request.approvedDate.toISOString().slice(0, 7)
          : request.requestedDate.toISOString().slice(0, 7);

        monthlyVolume.set(
          month,
          (monthlyVolume.get(month) ?? 0) + request.requestedAmount,
        );
      }
    }

    return {
      summary: {
        totalTransfers,
        totalApproved,
        totalRejected,
        approvalRate:
          decidedRequests > 0
            ? Number(((totalApproved / decidedRequests) * 100).toFixed(1))
            : 0,
        approvedToday,
        rejectedToday,
      },
      transfersByBranch: [...branchTotals.values()].sort(
        (left, right) => right.total - left.total,
      ),
      transfersByUniversity: [...universityTotals.values()]
        .sort((left, right) => right.total - left.total)
        .slice(0, 8),
      approvalRates: [
        { name: 'Approved', value: totalApproved },
        { name: 'Rejected', value: totalRejected },
        {
          name: 'Pending',
          value: Math.max(totalTransfers - totalApproved - totalRejected, 0),
        },
      ],
      transferVolume: [...monthlyVolume.entries()]
        .map(([month, amount]) => ({ month, amount }))
        .sort((left, right) => left.month.localeCompare(right.month)),
    };
  }

  async changeBranchStatus(
    requestId: string,
    { status, comment }: ChangeTransferRequestStatusDto,
  ) {
    const loggedUser = await this.getLoggedUserWithBranch();
    const transferRequest = await this.getTransferRequestById(requestId);

    if (transferRequest.branch.id !== loggedUser.branch?.id) {
      throw new ForbiddenException(
        'You cannot update requests outside your branch',
      );
    }

    if (
      transferRequest.status !== TRANSFER_REQUEST_STATUS.PENDING_BRANCH_APPROVAL
    ) {
      throw new BadRequestException('Transfer request is not awaiting branch approval');
    }

    if (
      ![
        TRANSFER_REQUEST_STATUS.PENDING_REGIONAL_APPROVAL,
        TRANSFER_REQUEST_STATUS.REJECTED,
      ].includes(status)
    ) {
      throw new BadRequestException('Branch manager status is invalid');
    }

    transferRequest.status = status;
    transferRequest.branchManagerComment = comment;
    transferRequest.approvedDate = new Date();

    const updatedTransferRequest =
      await this.transferRequestsRepo.save(transferRequest);

    await this.auditLogsService.createAuditLog({
      transferRequest: updatedTransferRequest,
      user: loggedUser,
      action:
        status === TRANSFER_REQUEST_STATUS.REJECTED
          ? AUDIT_ACTION.BRANCH_REJECTED
          : AUDIT_ACTION.BRANCH_APPROVED,
    });

    return updatedTransferRequest;
  }

  async changeRegionalStatus(
    requestId: string,
    { status, comment }: ChangeTransferRequestStatusDto,
  ) {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    const transferRequest = await this.getTransferRequestById(requestId);

    if (transferRequest.branch.region !== loggedUser.region) {
      throw new ForbiddenException(
        'You cannot update requests outside your region',
      );
    }

    if (
      transferRequest.status !== TRANSFER_REQUEST_STATUS.PENDING_REGIONAL_APPROVAL
    ) {
      throw new BadRequestException(
        'Transfer request is not awaiting regional approval',
      );
    }

    if (
      ![
        TRANSFER_REQUEST_STATUS.COMPLETED,
        TRANSFER_REQUEST_STATUS.REJECTED,
      ].includes(status)
    ) {
      throw new BadRequestException('Regional manager status is invalid');
    }

    transferRequest.status = status;
    transferRequest.regionalManagerComment = comment;
    transferRequest.approvedDate = new Date();

    if (status === TRANSFER_REQUEST_STATUS.COMPLETED) {
      const student = transferRequest.student;

      student.currentAccountBalance -= transferRequest.requestedAmount;
      student.amountTransferredSoFar += transferRequest.requestedAmount;

      await this.studentsRepo.save(student);
    }

    const updatedTransferRequest =
      await this.transferRequestsRepo.save(transferRequest);

    await this.auditLogsService.createAuditLog({
      transferRequest: updatedTransferRequest,
      user: loggedUser,
      action:
        status === TRANSFER_REQUEST_STATUS.REJECTED
          ? AUDIT_ACTION.REGIONAL_REJECTED
          : AUDIT_ACTION.REGIONAL_APPROVED,
    });

    if (status === TRANSFER_REQUEST_STATUS.COMPLETED) {
      await this.auditLogsService.createAuditLog({
        transferRequest: updatedTransferRequest,
        user: loggedUser,
        action: AUDIT_ACTION.TRANSFER_COMPLETED,
      });
    }

    return updatedTransferRequest;
  }

  private validateStudentRequest(student: Student, requestedAmount: number) {
    if (requestedAmount <= 0) {
      throw new BadRequestException('Requested amount must be greater than 0');
    }

    if (requestedAmount >= student.currentAccountBalance) {
      throw new BadRequestException(
        'Requested amount must be less than current account balance',
      );
    }

    const remainingTransferableAmount =
      student.eligibleTotalAmount - student.amountTransferredSoFar;

    if (requestedAmount >= remainingTransferableAmount) {
      throw new BadRequestException(
        'Requested amount must be less than remaining transferable amount',
      );
    }

    if (!student.active) {
      throw new BadRequestException('Student account is inactive');
    }
  }

  private async getTransferRequestById(requestId: string) {
    const transferRequest = await this.transferRequestsRepo.findOne({
      where: { id: requestId },
      relations: { student: true, branch: true },
    });

    if (!transferRequest) {
      throw new NotFoundException('Transfer request not found');
    }

    return transferRequest;
  }

  private async getLoggedUserWithBranch() {
    const loggedUser = this.usersService.getLoggedUser();

    if (!loggedUser) throw new NotFoundException('Logged user not found');

    const user = await this.usersRepo.findOne({
      where: { id: loggedUser.id },
      relations: { branch: true },
    });

    if (!user) throw new NotFoundException('User not found');

    if (user.role !== ROLE.BRANCH_MANAGER || !user.branch) {
      throw new ForbiddenException('Branch manager not assigned to a branch');
    }

    return user;
  }
}
