import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Branch } from './entities';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(Branch)
    private readonly branchesRepo: Repository<Branch>,
  ) {}

  async createBranch({
    branchName,
    code,
    region,
  }: {
    branchName: string;
    code: string;
    region: string;
  }) {
    const existingBranch = await this.branchesRepo.findOneBy({ code });

    if (existingBranch) {
      return existingBranch;
    }

    return this.branchesRepo.save(
      this.branchesRepo.create({
        branchName,
        code,
        region,
      }),
    );
  }

  async getBranchByName(branchName: string) {
    const branch = await this.branchesRepo.findOneBy({ branchName });

    if (!branch) throw new NotFoundException('Branch not found');

    return branch;
  }

  async getBranches() {
    return this.branchesRepo.find({
      order: {
        branchName: 'ASC',
      },
    });
  }
}
