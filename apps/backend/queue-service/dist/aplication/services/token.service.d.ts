export declare abstract class ITokenService {
    abstract generate(payload: any, expiresIn: string): string;
    abstract verify(token: string): Promise<any>;
}
