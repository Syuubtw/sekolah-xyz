import { IsInt, IsNumber, IsPositive, IsString, Max, Min } from 'class-validator';

export class GenerateSppDto {
  @IsInt()
  @Min(1)
  @Max(12)
  month!: number;

  @IsInt()
  @Min(2024)
  year!: number;

  @IsNumber()
  @IsPositive()
  amount!: number;
}

export class PaymentWebhookDto {
  @IsString()
  invoiceId!: string;

  @IsString()
  idempotencyKey!: string;

  @IsString()
  paymentRef!: string;

  @IsString()
  status!: 'SETTLEMENT' | 'PAID';
}
