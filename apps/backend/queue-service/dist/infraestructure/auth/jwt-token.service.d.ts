import { JwtService } from "@nestjs/jwt";
import { ITokenService } from "src/aplication/services/token.service";
export declare class JwtTokenService implements ITokenService {
    private readonly jwtService;
    constructor(jwtService: JwtService);
    generate(payload: any, expiresIn: string): string;
    verify(token: string): Promise<any>;
}
