import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { TRANSFER_REQUEST_STATUS } from '../../common/enums';

export class ChangeTransferRequestStatusDto {
  @ApiProperty({ enum: TRANSFER_REQUEST_STATUS })
  @IsEnum(TRANSFER_REQUEST_STATUS)
  status: TRANSFER_REQUEST_STATUS;

  @ApiProperty()
  @IsString()
  @IsOptional()
  comment?: string;
}
