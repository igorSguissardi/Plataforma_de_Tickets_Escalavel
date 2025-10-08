/**
 * @fileoverview Classe de caso de uso para publicar (enviar) uma mensagem para um serviço de fila FIFO.
 * Este caso de uso abstrai a comunicação com o gateway de fila.
 */


import { Inject, Injectable} from "@nestjs/common";
import { FifoGateway } from "../ports/fifo.gateway";
import { Fifo } from "src/domain/fifo.entity";

/**
 * @class PostMessageUseCase
 * @description Caso de uso responsável por enviar uma mensagem para a fila FIFO.
 * É usado para garantir que mensagens sejam processadas na ordem em que foram enviadas.
 */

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