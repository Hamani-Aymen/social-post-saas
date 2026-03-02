import { IsISO8601, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePostDto {
  @IsString()
  @MaxLength(280)
  content!: string;

  @IsOptional()
  @IsISO8601()
  scheduledFor?: string;
}

