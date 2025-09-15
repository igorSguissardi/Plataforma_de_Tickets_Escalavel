import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE = __ENV.BASE_URL || 'http://meu-projeto-dev-alb-1594288689.us-east-1.elb.amazonaws.com';
const NUM_TEST_USERS = __ENV.NUM_USERS ? parseInt(__ENV.NUM_USERS) : 500;
const EVENT_CAPACITY = __ENV.EVENT_CAPACITY ? parseInt(__ENV.EVENT_CAPACITY) : 10000;
const SCENARIO = __ENV.SCENARIO || 'massive_sale';

// OPTIONS dinâmicos por cenário
export let options = (function() {
  if (SCENARIO === 'massive_sale') {
    return {
      scenarios: {
        test: {
          executor: 'constant-arrival-rate',
          rate: 84, // ~10k / 120s
          timeUnit: '1s',
          duration: '120s',
          preAllocatedVUs: 200,
          maxVUs: 2000,
        }
      },
      thresholds: {
        'http_req_failed': ['rate<0.02'], // <2% erros tolerados (ajuste)
        'http_req_duration': ['p95<1200'], // sugestão inicial
      }
    };
  } else if (SCENARIO === 'ramp_up') {
    return {
      scenarios: {
        test: {
          executor: 'ramping-arrival-rate',
          startRate: 1,
          timeUnit: '1s',
          stages: [
            { target: 84, duration: '60s' }, // ramp-up 0->84 em 60s
            { target: 84, duration: '60s' }, // manter 60s
            { target: 1, duration: '60s' },  // ramp-down
          ],
          preAllocatedVUs: 200,
          maxVUs: 2000,
        }
      },
      thresholds: {
        'http_req_failed': ['rate<0.02'],
        'http_req_duration': ['p95<1200'],
      }
    };
  } else if (SCENARIO === 'spike') {
    return {
      scenarios: {
        spike: {
          executor: 'constant-arrival-rate',
          rate: 168, // 2x pico
          timeUnit: '1s',
          duration: '30s',
          preAllocatedVUs: 300,
          maxVUs: 3000,
        }
      },
      thresholds: {
        'http_req_failed': ['rate<0.05'], // spike pode ter mais erros
      }
    };
  } else {
    // default fallback
    return {};
  }
})();

// --- helper: JSON headers ---
function jsonHeaders(token) {
  let h = {'Content-Type': 'application/json'};
  if (token) h['Authorization'] = `Bearer ${token}`;
  return h;
}

// --- Setup: cria evento, ticket type e usuários/token pool ---
export function setup() {
  // 1) Criar evento
  const eventPayload = {
    "Name": "Stress Test Event",
    "Description": "Evento gerado para testes",
    "Event_Date": "2025-12-31T20:00:00Z",
    "Image_URL": "https://example.com/img.jpg",
    "Genre": "Test",
    "Location": {"City":"Sao Paulo","State":"SP","Address":"Av. Teste","Capacity": EVENT_CAPACITY},
    "Organizer": {"Name":"LoadTest","Email":"loadtest@example.com","Phone":"+5511999999999"},
    "Tickets": [{"Sector":"Geral","Type":"Normal","Price":1.0,"Quantity": EVENT_CAPACITY}]
  };

  let res = http.post(`${BASE}/events`, JSON.stringify(eventPayload), { headers: {'Content-Type':'application/json'} });
  if (!(res.status === 201 || res.status === 200)) {
    console.log('Criar evento retornou:', res.status, res.body);
    // prossegue mesmo assim — talvez evento já exista
  }
  // tenta extrair event_id do body ou busca lista
  let event_id = null;
  try {
    const j = res.json();
    event_id = j.id || j.event_id || j.EventId || null;
  } catch (e) { event_id = null; }

  if (!event_id) {
    // fallback: buscar lista e pegar o último (tenta chamada GET /events)
    let list = http.get(`${BASE}/events`);
    if (list.status === 200) {
      try {
        let arr = list.json();
        if (Array.isArray(arr) && arr.length>0) {
          event_id = arr[arr.length-1].id || arr[arr.length-1].EventId || arr[arr.length-1]._id || null;
        }
      } catch(e) {}
    }
  }
  if (!event_id) {
    console.log('Não foi possível obter event_id automaticamente. Você pode criar o evento manualmente e passar EVENT_ID via env var.');
  }

  // 2) Criar ticket types (se preciso) - usa /createTickets
  let ticket_type_id = null;
  if (event_id) {
    const ticketPayload = [{
      "sector": "G",
      "type": "Normal",
      "price": 1.0,
      "event_id": event_id,
      "quantity": EVENT_CAPACITY
    }];
    let tr = http.post(`${BASE}/createTickets`, JSON.stringify(ticketPayload), { headers: {'Content-Type':'application/json'} });
    if (tr.status === 201 || tr.status === 200) {
      try {
        let arr = tr.json();
        if (Array.isArray(arr) && arr.length>0) ticket_type_id = arr[0].ticket_type_id || arr[0].ticket_type || null;
      } catch(e){}
    } else {
      console.log('createTickets retornou:', tr.status, tr.body);
    }
  }

  // 3) Criar pool de usuários de teste e tokens
  let users = [];
  for (let i=0;i<NUM_TEST_USERS;i++) {
    const u = {
      "email": `loadtest_user_${Date.now()}_${i}@example.com`,
      "password": "SenhaTeste123!",
      "first_name": "Load",
      "last_name": `User${i}`,
      "cpf": `${10000000000 + i}`,
      "phone": "+5511999999999",
      "birth_date": "1990-01-01",
      "is_admin": false
    };
    let r = http.post(`${BASE}/registrar`, JSON.stringify(u), { headers: {'Content-Type':'application/json'} });
    // ignorar falhas (usuário pode já existir)
    // login para obter token
    let loginBody = `username=${encodeURIComponent(u.email)}&password=${encodeURIComponent(u.password)}`;
    let tokenResp = http.post(`${BASE}/token`, loginBody, { headers: {'Content-Type':'application/x-www-form-urlencoded'} });
    if (tokenResp.status === 200) {
      try {
        let j = tokenResp.json();
        users.push({ token: j.access_token, user_id: j.user_id || null, email: u.email });
      } catch(e) {}
    } else {
      // tenta extrair id do registro (201)
      try {
        let regj = r.json();
        let uid = regj.user_id || null;
        // se não há token, guarda usuário sem token (não será usado)
        users.push({ token: null, user_id: uid, email: u.email });
      } catch(e) {
        users.push({ token: null, user_id: null, email: u.email });
      }
    }
  }

  return { event_id: event_id, ticket_type_id: ticket_type_id, users: users };
}

// --- Default function: cada VU faz 1 POST /buyTicket por iteração ---
export default function(data) {
  const users = data.users || [];
  if (users.length === 0) {
    // sem usuários, aborta rápido
    return;
  }

  // escolhe usuário aleatório do pool com token
  const u = users[Math.floor(Math.random() * users.length)];
  const token = u.token;
  const user_id = u.user_id;

  const payload = JSON.stringify({
    ticket_type_id: data.ticket_type_id || __ENV.TICKET_TYPE_ID || 'tt-1',
    user_id: user_id || __ENV.FALLBACK_USER || 'user-123'
  });

  const res = http.post(`${BASE}/buyTicket`, payload, { headers: jsonHeaders(token) });

  check(res, {
    'comprou 200': (r) => r.status === 200
  });

  // pequena pausa para não saturar VU internamente
  sleep(0.01);
}
