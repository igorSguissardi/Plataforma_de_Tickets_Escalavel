import http from 'k6/http';
import ws from 'k6/ws';
import { check, sleep } from 'k6';

/**
 * @fileoverview Script de teste de carga (Load Test) para o Queue Service utilizando K6.
 * Simula o cenário de usuários entrando na fila via HTTP e aguardando em tempo real (WebSocket)
 * até receberem um token de acesso, que é posteriormente validado via HTTP.
 * @module LoadTest
 * @author [Seu Nome ou Time]
 */

/**
 * Define as opções e o perfil de carga do teste.
 * O teste simula uma rampa de subida, manutenção e descida de usuários virtuais (VUs).
 * @constant {object}
 */

// Opções do teste: Define o comportamento da carga
export const options = {
  stages: [
    // Rampa de subida: vai de 1 para 100 usuários em 30 segundos
    { duration: '5s', target: 5000 },
    // Mantém a carga de 100 usuários por 1 minuto
    { duration: '1m', target: 10000 },
    // Rampa de descida: volta para 0 usuários em 15 segundos
    { duration: '15s', target: 5000 },
  ],
};

/**
 * A função principal que representa o fluxo de um único Usuário Virtual (VU).
 * O fluxo inclui: conectar ao WebSocket, registrar-se, entrar na fila (HTTP),
 * aguardar o token de acesso (WebSocket), validar o token (HTTP) e desconectar.
 * @returns {void}
 */

// A função principal que cada Usuário Virtual (VU) irá executar
export default function () {
  const eventId = '233429bb-c354-46de-acdc-322ce16667ac';
  // Cria um ID de usuário único para cada VU e cada iteração
  const userId = `user-${__VU}-${__ITER}`; 

  const wsUrl = 'ws://localhost:3005/queue/ws';
  const httpUrlBase = 'http://localhost:3005';

  // O k6/ws.connect retorna uma resposta que usamos para interagir com o WebSocket
  const res = ws.connect(wsUrl, null, function (socket) {
    // 1. Assim que a conexão WebSocket abre
    socket.on('open', () => {
      // 2. Registra o usuário
      socket.send(JSON.stringify({
        event: 'register',
        data: { userId },
      }));

      // 3. Entra na fila via HTTP (logo após registrar no WS)
      const joinQueueRes = http.post(
        `${httpUrlBase}/queue/join`,
        JSON.stringify({ userId, eventId }),
        { headers: { 'Content-Type': 'application/json' } }
      );
      // Verifica se a requisição HTTP foi bem sucedida
      check(joinQueueRes, { 'joined queue successfully': (r) => r.status === 201 });
    });

    // 4. Fica "ouvindo" por mensagens do servidor
    socket.on('message', (data) => {
      const message = JSON.parse(data);
      if (message.event === 'accessGranted') {
        // Verifica se o token foi recebido
        check(message.data, { 'received access token': (d) => d.token && d.token.length > 10 });
        
        // 5. Valida o token recebido
        const validateTokenRes = http.post(
            `${httpUrlBase}/queue/validate-token`,
            JSON.stringify({ token: message.data.token }),
            { headers: { 'Content-Type': 'application/json' } }
        );
        check(validateTokenRes, { 'token validated successfully': (r) => r.status === 201 });

        // 6. Fecha a conexão após o fluxo completo
        socket.close();
      }
    });

    // Define um timeout. Se o token não chegar em 30s, o teste para este VU falha.
    socket.setTimeout(() => {
      console.error(`Timeout waiting for token for user ${userId}`);
      socket.close();
    }, 30000); 

    // O que fazer quando a conexão fechar
    socket.on('close', () => {
      // console.log(`WebSocket disconnected for user ${userId}`);
    });

    // O que fazer em caso de erro
    socket.on('error', function (e) {
      console.error('An unexpected error occurred: ', e.error());
    });
  });

  // Verifica se a conexão WebSocket foi estabelecida com sucesso
  check(res, { 'WebSocket connection successful': (r) => r && r.status === 101 });

  // Aguarda um pouco entre as iterações de cada usuário
  sleep(1);
}