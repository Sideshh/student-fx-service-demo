import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators';
import { ROLE } from '../common/enums';
import { AuthGuard, RolesGuard } from '../common/guards';
import { BranchesService } from './branches.service';

@Controller('branches')
@ApiTags('Branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(ROLE.BRANCH_MANAGER, ROLE.REGIONAL_MANAGER)
  @ApiBearerAuth('accessToken')
  getBranches() {
    return this.branchesService.getBranches();
  }
}
