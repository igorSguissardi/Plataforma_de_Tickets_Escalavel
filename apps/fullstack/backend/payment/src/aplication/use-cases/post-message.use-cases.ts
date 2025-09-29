import { Inject, Injectable} from "@nestjs/common";
import { FifoGateway } from "../ports/fifo.gateway";
import { Fifo } from "src/domain/fifo.entity";

@Injectable()
export class PostMessageUseCase {
    constructor(
        @Inject(FifoGateway)
        private readonly fifoGateway: FifoGateway
    ){}

    async execute(id: string, body: any): Promise<Fifo>{
        return this.fifoGateway.postMessage(id, body)
    }
}