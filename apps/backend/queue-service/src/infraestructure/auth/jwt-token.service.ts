import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ITokenService } from "src/aplication/services/token.service";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class JwtTokenService implements ITokenService {
    constructor(private readonly jwtService: JwtService, private readonly configService: ConfigService){}

    generate(payload: any, expiresIn: string): string {
    return this.jwtService.sign(payload, { 
      secret: this.configService.get<string>('JWT_QUEUE_SECRET'), 
      expiresIn 
    });
  }

    async verify(token: string): Promise<any> {
    try {
      return await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_QUEUE_SECRET'),
      });
    } catch (error) {
      console.error('[DEBUG] Erro detalhado da verificação do JWT:', error.message);
      return null;
    }
  }
}