/**
 * @fileoverview Estratégia de autenticação JWT para o NestJS Passport.
 * Responsável por extrair e validar o token JWT recebido no cabeçalho.
 */


import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * @class JwtStrategy
 * @augments PassportStrategy
 * @description Define a estratégia para validação de tokens JWT.
 * Configura como o token será extraído (Bearer Token) e qual chave secreta será usada.
 */

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(configService: ConfigService) {
    const secret: string =
      configService.get<string>('JWT_SECRET') || "default";
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    return { userId: payload.user_id, sub: payload.sub };
  }
}
