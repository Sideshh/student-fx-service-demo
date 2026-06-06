import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateTransferRequestDto {
  @ApiProperty()
  @IsNumber()
  @Min(0.01)
  requestedAmount: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  purpose: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  universityName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  universityAccountNumber: string;
}
