import {
  IsString,
  IsIn,
  IsInt,
  Min,
  Max,
  Length,
  IsDateString,
} from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @IsIn(['R301', 'R302', 'R401', 'R402'])
  room: string;

  @IsString()
  @Length(1, 80)
  bookedBy: string;

  @IsDateString()
  date: string;

  @IsInt()
  @Min(8)
  @Max(18)
  startHour: number;

  @IsInt()
  @Min(1)
  @Max(4)
  hours: number;
}