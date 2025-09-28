import { ITokenService } from '../services/token.service';
export declare class ValidateTokenUseCase {
    private readonly tokenService;
    constructor(tokenService: ITokenService);
    execute(token: string): Promise<any | null>;
}
