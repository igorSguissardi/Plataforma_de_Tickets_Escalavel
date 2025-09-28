import { Injectable, Inject } from '@nestjs/common';
import { ITokenService } from '../services/token.service';

@Injectable()
export class ValidateTokenUseCase {
  constructor(
    @Inject(ITokenService) private readonly tokenService: ITokenService,
  ) {}

  // O ITokenService já deve ter um método para verificar, vamos adicioná-lo
  async execute(token: string): Promise<any | null> {
    try {
      // Supondo que seu ITokenService tenha um método verify
      return await this.tokenService.verify(token); 
    } catch {
      return null;
    }
  }
}