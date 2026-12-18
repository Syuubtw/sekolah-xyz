import { Module } from '@nestjs/common';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';
import { PaymentWebhookController } from './payment-webhook.controller';

@Module({
  controllers: [FinanceController, PaymentWebhookController],
  providers: [FinanceService],
  exports: [FinanceService],
})
export class FinanceModule {}
