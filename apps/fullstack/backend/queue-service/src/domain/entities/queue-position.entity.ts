/**
 * @file Arquivo que define a entidade de domínio `QueuePosition` e sua interface de propriedades.
 *
 * @description
 * A entidade `QueuePosition` representa a entrada de um usuário em uma fila de evento,
 * armazenando dados essenciais como o ID do usuário, ID do evento e o tempo de entrada.
 */

/**
 * Interface que define as propriedades obrigatórias e opcionais de uma posição na fila.
 *
 * @property {string} userId - O ID único do usuário.
 * @property {string} eventId - O ID único do evento associado à fila.
 * @property {number} entryTime - O timestamp (em milissegundos) de quando o usuário entrou na fila.
 * @property {number} [position] - A posição atual do usuário na fila (opcional, geralmente preenchida ao consultar).
 */

export interface QueuePositionProps {
    userId: string;
    eventId: string;
    entryTime: number;
    position?: number;
}

/**
 * Classe que representa a entidade de domínio de uma posição de usuário em uma fila de evento.
 */

export class QueuePosition{
    public readonly userId: string;
    public readonly eventId: string;
    public readonly entryTime: number;
    public position?: number;

    private constructor(props: QueuePositionProps){
        Object.assign(this, props);
    }
    
     /**
     * Cria uma nova instância de QueuePosition com o tempo de entrada (entryTime) definido
     * como o momento atual.
     *
     * @param {object} data - IDs essenciais para a nova posição.
     * @param {string} data.userId - O ID único do usuário.
     * @param {string} data.eventId - O ID único do evento.
     * @returns {QueuePosition} Uma nova entidade de posição na fila.
     */
    public static create(data: {userId: string; eventId: string}): QueuePosition{
        return new QueuePosition({
            ...data,
            entryTime: Date.now()
        })
    }
}