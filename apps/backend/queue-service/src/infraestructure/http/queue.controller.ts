import { Controller, Post, Body, Get, Param, UsePipes, ValidationPipe, NotFoundException } from '@nestjs/common';
import { JoinQueueUseCase } from 'src/aplication/use-cases/join-queu.use-case';
import { CheckQueueStatusUseCase } from 'src/aplication/use-cases/check-queue-status.use-case';
import { JoinQueueDto } from '../dtos/join-queue.dto';
// Vamos adicionar um caso de uso para validar o token também
import { ValidateTokenUseCase } from 'src/aplication/use-cases/validate-token.use-case';
import { ValidateTokenDto } from '../dtos/validate-token.dto';

@Controller('queue')
export class QueueController {
  constructor(
    private readonly joinQueueUseCase: JoinQueueUseCase,
    private readonly checkQueueStatusUseCase: CheckQueueStatusUseCase,
    private readonly validateTokenUseCase: ValidateTokenUseCase,
  ) {}

  @Post('join')
  @UsePipes(new ValidationPipe())
  async join(@Body() body: JoinQueueDto) {
    const result = await this.joinQueueUseCase.execute(body);
    return { 
      message: 'Você entrou na fila com sucesso.',
      position: result.position 
    };
  }

  @Get('status/:eventId/:userId')
  async getStatus(@Param('eventId') eventId: string, @Param('userId') userId: string) {
    try {
      return await this.checkQueueStatusUseCase.execute({ eventId, userId });
    } catch (error) {
      if (error instanceof NotFoundException) {
        return { message: error.message };
      }
      throw error;
    }
  }

    @Post('validate-token')
  @UsePipes(new ValidationPipe())
  async validateToken(@Body() body: ValidateTokenDto) {
    console.log('[DEBUG] Recebido pedido para validar token:', body.token);
    const payload = await this.validateTokenUseCase.execute(body.token);
    
    if (!payload) {
      console.error('[DEBUG] Validação do token FALHOU.');
      return { valid: false };
    }

    console.log('[DEBUG] Validação do token BEM-SUCEDIDA. Payload:', payload);
    return { valid: true, data: payload };
  }
}