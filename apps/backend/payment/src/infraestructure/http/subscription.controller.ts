import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { SqsService } from '@ssut/nestjs-sqs';
import { CreatePaymentIntentUseCase } from 'src/aplication/use-cases/create-payment-intent.use-cases';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

class CreatePaymentIntentDto {
    amount: number;
    currency: string
}

@Controller('subscription')
export class SubscriptionController {
    constructor(
        private readonly createPaymentIntentUseCase: CreatePaymentIntentUseCase,
        //Só testando
        private readonly sqsService: SqsService
    ) {}

    @UseGuards(JwtAuthGuard)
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

    @Post('teste')
    async dispatchSomethin(){
        await this.sqsService.send('ticketsProducer1', {
            id: 'id',
            body: {key: "Acho que chegou"}
        })
    }
}