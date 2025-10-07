/**
 * @fileoverview Controlador HTTP para funcionalidades de assinatura/pagamento inicial.
 * Expõe o endpoint para criar uma intenção de pagamento.
 */

import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CreatePaymentIntentUseCase } from 'src/aplication/use-cases/create-payment-intent.use-cases';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

/**
 * @class CreatePaymentIntentDto
 * @description Data Transfer Object (DTO) para a requisição de criação de intenção de pagamento.
 */

class CreatePaymentIntentDto {
    amount: number;
    currency: string
}

@Controller('subscription')
export class SubscriptionController {
    constructor(
        private readonly createPaymentIntentUseCase: CreatePaymentIntentUseCase,
    ) {}

    // @UseGuards(JwtAuthGuard)
    @Post()
    async createPaymentIntent(
        @Body() data: CreatePaymentIntentDto,
    ): Promise<any> {
        const payment = await this.createPaymentIntentUseCase.execute(
            data.amount,
            data.currency ?? 'brl'
        );

        return{ clientSecret: payment.clientSecret}
    }

}