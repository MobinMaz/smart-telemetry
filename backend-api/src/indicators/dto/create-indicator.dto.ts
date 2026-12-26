
import {
  IsBoolean,
  IsNotEmpty,
  Matches,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateIndicatorDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(50)
  code: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  color?: string;

  @IsOptional()
  @IsBoolean()
  isOn?: boolean;
}
