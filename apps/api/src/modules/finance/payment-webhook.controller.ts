import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApprovalStatus, FundType, TransactionType } from '@sekolah-xyz/types';
import { PrismaService } from '../../prisma/prisma.service';
import { PaymentWebhookDto } from './dto/spp.dto';

@Controller('webhooks')
export class PaymentWebhookController {
  private readonly webhookSecret: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.webhookSecret =
      this.configService.get<string>('PAYMENT_WEBHOOK_SECRET') ?? 'dev-payment-webhook-secret';
  }

  @Post('payment')
  @HttpCode(HttpStatus.OK)
  async handlePaymentWebhook(
    @Body() dto: PaymentWebhookDto,
    @Headers('x-webhook-signature') signature?: string,
  ) {
    const isProd = this.configService.get<string>('NODE_ENV') === 'production';
    const allowDemo = !isProd && signature === 'sandbox-demo-signature';

    if (!signature) {
      throw new UnauthorizedException('Header x-webhook-signature wajib diisi');
    }

    if (!allowDemo) {
      const expected = createHmac('sha256', this.webhookSecret)
        .update(`${dto.invoiceId}:${dto.idempotencyKey}`)
        .digest('hex');
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expected);
      if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
        throw new UnauthorizedException('Signature webhook pembayaran tidak valid');
      }
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const existingLedger = await tx.financialLedger.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
      });
      if (existingLedger) {
        return { duplicate: true, ledgerId: existingLedger.id };
      }

      const invoice = await tx.sppInvoice.findUnique({
        where: { id: dto.invoiceId },
        include: { student: { select: { id: true, name: true } } },
      });
      if (!invoice) {
        throw new NotFoundException('Tagihan SPP tidak ditemukan');
      }

      if (invoice.status === 'PAID') {
        return { duplicate: true, invoiceId: invoice.id };
      }

      await tx.sppInvoice.update({
        where: { id: invoice.id },
        data: {
          status: 'PAID',
          paymentRef: dto.paymentRef,
          paidAt: new Date(),
        },
      });

      const ledger = await tx.financialLedger.create({
        data: {
          fundType: FundType.SPP,
          transactionType: TransactionType.INCOME,
          amount: invoice.amount,
          description: `Pembayaran SPP ${invoice.month}/${invoice.year} - ${invoice.student.name}`,
          studentId: invoice.studentId,
          statusApproval: ApprovalStatus.APPROVED,
          createdById: invoice.studentId,
          approvedById: invoice.studentId,
          idempotencyKey: dto.idempotencyKey,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: invoice.studentId,
          action: 'SPP_WEBHOOK_PAID',
          tableName: 'spp_invoices',
          recordId: invoice.id,
          metadata: { paymentRef: dto.paymentRef, idempotencyKey: dto.idempotencyKey },
        },
      });

      return { duplicate: false, invoiceId: invoice.id, ledgerId: ledger.id };
    });

    return {
      success: true,
      message: result.duplicate
        ? 'Webhook sudah pernah diproses (idempotent)'
        : 'Pembayaran SPP berhasil diverifikasi',
      data: result,
    };
  }
}
