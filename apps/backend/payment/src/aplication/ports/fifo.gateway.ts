import { Fifo } from "src/domain/fifo.entity";

export abstract class FifoGateway {
    abstract postMessage(id:string, body:any): Promise<Fifo>
}