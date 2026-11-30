import type { Module } from '../types';

export const realtime: Module = {
  id: 'realtime',
  code: 'RT',
  name: { id: 'Real-time (WebSocket/SSE)', en: 'Real-time (WebSocket/SSE)' },
  description: {
    id: 'Mengirim update langsung ke client untuk chat, notifikasi, dan dashboard, tanpa membuat server kewalahan oleh koneksi yang terus terbuka.',
    en: 'Pushing live updates to clients for chat, notifications, and dashboards without long-lived connections overwhelming your servers.',
  },
  diagram: {
    title: { id: 'Fan-out lintas instance lewat pub/sub', en: 'Fan-out across instances via pub/sub' },
    rows: [
      [{ id: 'svc', label: { id: 'Service publish event', en: 'Service publishes event' }, sub: { id: 'room: order-42', en: 'room: order-42' } }],
      [{ id: 'ps', label: { id: 'Pub/sub', en: 'Pub/sub' }, sub: { id: 'Redis / NATS', en: 'Redis / NATS' }, tone: 'accent' }],
      [
        { id: 'g1', label: { id: 'Gateway #1', en: 'Gateway #1' }, tone: 'primary' },
        { id: 'g2', label: { id: 'Gateway #2', en: 'Gateway #2' }, tone: 'primary' },
      ],
      [
        { id: 'c1', label: { id: 'Client A, B', en: 'Clients A, B' }, tone: 'success' },
        { id: 'c2', label: { id: 'Client C', en: 'Client C' }, tone: 'success' },
      ],
    ],
    edges: [
      { from: 'svc', to: 'ps' },
      { from: 'ps', to: 'g1' },
      { from: 'ps', to: 'g2' },
      { from: 'g1', to: 'c1' },
      { from: 'g2', to: 'c2' },
    ],
    caption: {
      id: 'Client terhubung ke instance yang berbeda-beda, jadi event harus disebar ke semua instance.',
      en: 'Clients connect to different instances, so events must be broadcast to every instance.',
    },
  },
  practices: [
    {
      id: 'rt-choose-transport',
      priority: 'should',
      title: { id: 'Pilih transport yang paling sederhana', en: 'Pick the simplest transport that works' },
      summary: {
        id: 'Polling untuk update jarang, SSE untuk server → client, WebSocket hanya jika butuh dua arah dengan latensi rendah.',
        en: 'Polling for rare updates, SSE for server → client, WebSocket only when you need low-latency two-way traffic.',
      },
      why: {
        id: 'WebSocket paling fleksibel tapi paling mahal dioperasikan. Banyak fitur "real-time" cukup dengan SSE yang memakai HTTP biasa dan reconnect otomatis.',
        en: 'WebSockets are the most flexible but costliest to operate. Many "real-time" features work fine with SSE over plain HTTP with built-in reconnect.',
      },
      how: {
        id: [
          'Status pesanan yang berubah tiap beberapa menit: polling 15–30 detik sudah cukup.',
          'Notifikasi atau progress bar: SSE.',
          'Chat, kolaborasi, game: WebSocket.',
        ],
        en: [
          'Order status that changes every few minutes: polling every 15–30 seconds is enough.',
          'Notifications or progress bars: SSE.',
          'Chat, collaboration, games: WebSocket.',
        ],
      },
      scenario: {
        id: 'Tim aplikasi pesan-antar makanan membangun cluster WebSocket hanya untuk menampilkan status "pesanan sedang dimasak". Mereka harus mengurus sticky session, idle timeout, dan scaling koneksi, padahal status hanya berubah 4–5 kali per pesanan. SSE atau polling 15 detik sudah cukup dan jauh lebih murah dioperasikan.',
        en: 'A food delivery team built a WebSocket cluster just to show "your order is being cooked". They had to manage sticky sessions, idle timeouts, and connection scaling, even though the status only changes 4–5 times per order. SSE or 15-second polling would have been enough and far cheaper to run.',
      },
      references: [
        { label: 'MDN — Using server-sent events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events' },
        { label: 'RFC 6455 — The WebSocket Protocol', url: 'https://www.rfc-editor.org/rfc/rfc6455' },
      ],
      tags: ['websocket', 'sse', 'polling', 'transport'],
    },
    {
      id: 'rt-auth-connection',
      priority: 'must',
      title: { id: 'Autentikasi dan otorisasi koneksi', en: 'Authenticate and authorize connections' },
      summary: {
        id: 'Verifikasi identitas saat koneksi dibuka, cek izin setiap kali subscribe ke channel, dan putus koneksi saat sesi dicabut.',
        en: 'Verify identity on connect, check permissions on every channel subscribe, and drop connections when sessions are revoked.',
      },
      why: {
        id: 'Koneksi bisa hidup berjam-jam. Kalau izin hanya dicek di awal, user yang sudah dikeluarkan dari tim tetap menerima data.',
        en: 'Connections can live for hours. If permissions are only checked at the start, users removed from a team keep receiving data.',
      },
      how: {
        id: [
          'Pakai token berumur pendek atau tiket sekali pakai untuk handshake; jangan taruh token panjang di URL karena bisa tercatat di log.',
          'Cek Origin pada handshake WebSocket untuk mencegah cross-site WebSocket hijacking.',
          'Paksa reconnect berkala supaya token diperbarui.',
        ],
        en: [
          "Use short-lived tokens or one-time tickets for the handshake; don't put long-lived tokens in URLs because they end up in logs.",
          'Check Origin on the WebSocket handshake to prevent cross-site WebSocket hijacking.',
          'Force periodic reconnects so tokens get refreshed.',
        ],
      },
      scenario: {
        id: 'Karyawan yang baru dikeluarkan dari tim proyek di aplikasi kolaborasi tetap menerima update dokumen rahasia lewat WebSocket yang terbuka sejak pagi, karena izin hanya dicek saat koneksi dibuka. Cek izin di setiap subscribe dan memutus koneksi saat akses dicabut menutup celah ini.',
        en: 'An employee just removed from a project team in a collaboration app kept receiving confidential document updates over a WebSocket opened that morning, because permissions were only checked on connect. Checking permissions on every subscribe and dropping connections when access is revoked closes this gap.',
      },
      references: [
        { label: 'OWASP — WebSocket Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html' },
      ],
      tags: ['authentication', 'authorization', 'websocket', 'cswsh'],
    },
    {
      id: 'rt-reconnect',
      priority: 'must',
      title: { id: 'Reconnect dengan backoff dan sinkronisasi ulang', en: 'Reconnect with backoff and resync' },
      summary: {
        id: 'Client harus menyambung ulang dengan jeda acak yang makin panjang, lalu mengambil event yang terlewat.',
        en: 'Clients must reconnect with growing randomized delays, then fetch the events they missed.',
      },
      why: {
        id: 'Saat server restart, ribuan client yang langsung reconnect bersamaan bisa menjatuhkan server lagi. Tanpa sinkronisasi ulang, data di layar jadi tertinggal.',
        en: 'When a server restarts, thousands of clients reconnecting at once can knock it over again. Without resync, on-screen data goes stale.',
      },
      how: {
        id: [
          'Kirim ID event terakhir saat reconnect (SSE punya Last-Event-ID) dan kirim ulang yang terlewat.',
          'Kalau jaraknya terlalu jauh, minta client memuat ulang data lewat API biasa.',
        ],
        en: [
          'Send the last event ID on reconnect (SSE has Last-Event-ID) and replay what was missed.',
          'If the gap is too large, have the client reload data through the regular API.',
        ],
      },
      diagram: {
        title: { id: 'Reconnect yang aman', en: 'A safe reconnect' },
        rows: [
          [{ id: 'drop', label: { id: 'Koneksi putus', en: 'Connection drops' }, tone: 'danger' }],
          [{ id: 'wait', label: { id: 'Tunggu jeda acak', en: 'Wait a random delay' }, sub: { id: '1s, 2s, 4s… maks 30s', en: '1s, 2s, 4s… max 30s' }, tone: 'warning' }],
          [{ id: 'conn', label: { id: 'Sambung ulang + last event id', en: 'Reconnect + last event id' }, tone: 'primary' }],
          [
            { id: 'replay', label: { id: 'Kirim event terlewat', en: 'Replay missed events' }, tone: 'success' },
            { id: 'reload', label: { id: 'Terlalu jauh: muat ulang data', en: 'Gap too big: reload data' }, tone: 'accent' },
          ],
        ],
        edges: [
          { from: 'drop', to: 'wait' },
          { from: 'wait', to: 'conn' },
          { from: 'conn', to: 'replay' },
          { from: 'conn', to: 'reload' },
        ],
      },
      scenario: {
        id: 'Server chat sebuah aplikasi komunitas restart saat deploy, dan 80.000 client langsung reconnect di detik yang sama. Lonjakan itu membuat server kewalahan dan restart lagi berkali-kali. Dengan jeda acak 1–30 detik, reconnect tersebar, dan Last-Event-ID membantu mengirim pesan yang terlewat.',
        en: 'A community app\'s chat server restarted during a deploy and 80,000 clients reconnected in the same second. The spike overwhelmed the server and it restarted again and again. With random 1–30 second delays, reconnects spread out, and Last-Event-ID helps replay missed messages.',
      },
      references: [
        { label: 'WHATWG HTML Standard — Server-sent events', url: 'https://html.spec.whatwg.org/multipage/server-sent-events.html' },
        { label: 'AWS Builders\' Library — Timeouts, retries, and backoff with jitter', url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/' },
      ],
      tags: ['reconnect', 'backoff', 'last-event-id', 'resync'],
    },
    {
      id: 'rt-fanout-pubsub',
      priority: 'must',
      title: { id: 'Fan-out lewat pub/sub saat ada banyak instance', en: 'Fan out via pub/sub across instances' },
      summary: {
        id: 'Pakai Redis Pub/Sub, NATS, atau sejenisnya supaya event sampai ke client di instance mana pun.',
        en: 'Use Redis Pub/Sub, NATS, or similar so events reach clients on any instance.',
      },
      why: {
        id: 'Tanpa pub/sub, user hanya menerima event yang kebetulan diproses di instance tempat ia terhubung.',
        en: 'Without pub/sub, users only receive events that happen to be processed on the instance they are connected to.',
      },
      how: {
        id: ['Gunakan channel per room/topik, bukan satu channel global.', 'Pastikan pesan bisa hilang tanpa merusak data; sumber kebenaran tetap di database.'],
        en: ['Use channels per room/topic, not one global channel.', 'Make sure losing a message does not corrupt data; the database stays the source of truth.'],
      },
      scenario: {
        id: 'Aplikasi live score menambah instance kedua saat trafik naik. Tiba-tiba separuh user tidak melihat update gol, karena event diproses di instance A sementara mereka terhubung ke instance B. Redis Pub/Sub membuat setiap instance menerima event yang sama dan meneruskannya ke client masing-masing.',
        en: 'A live score app added a second instance as traffic grew. Suddenly half the users missed goal updates, because events were processed on instance A while they were connected to instance B. Redis Pub/Sub lets every instance receive the same event and forward it to its own clients.',
      },
      references: [
        { label: 'Redis Docs — Pub/Sub', url: 'https://redis.io/docs/latest/develop/interact/pubsub/' },
        { label: 'Socket.IO — Redis adapter', url: 'https://socket.io/docs/v4/redis-adapter/' },
      ],
      tags: ['pub/sub', 'redis', 'nats', 'fan-out', 'scaling'],
    },
    {
      id: 'rt-backpressure',
      priority: 'should',
      title: { id: 'Backpressure untuk client lambat', en: 'Backpressure for slow clients' },
      summary: {
        id: 'Batasi buffer pesan per koneksi, dan putus atau gabungkan pesan untuk client yang tidak sanggup mengikuti.',
        en: "Cap per-connection message buffers, and drop or coalesce messages for clients that can't keep up.",
      },
      why: {
        id: 'Satu client di jaringan lambat bisa menumpuk antrian pesan di memori server sampai server kehabisan memori.',
        en: "One client on a slow network can pile up queued messages in server memory until it runs out.",
      },
      how: {
        id: ['Untuk data yang sering berubah (harga, lokasi), kirim nilai terbaru saja.', 'Pantau jumlah koneksi, ukuran buffer, dan pesan yang dibuang.'],
        en: ['For fast-changing data (prices, locations), send only the latest value.', 'Monitor connection counts, buffer sizes, and dropped messages.'],
      },
      scenario: {
        id: 'Aplikasi pemantau harga saham mengirim update 50 kali per detik ke setiap client. Beberapa ratus user di jaringan seluler lemah tidak sanggup menerima secepat itu, antrian pesan menumpuk di memori server, dan server mati karena kehabisan memori. Dengan hanya mengirim harga terbaru, client yang lambat cukup menerima update yang lebih jarang.',
        en: 'A stock price app pushed 50 updates per second to every client. A few hundred users on weak mobile networks could not keep up, queued messages piled up in server memory, and the server crashed out of memory. Sending only the latest price lets slow clients just receive fewer updates.',
      },
      references: [
        { label: 'Node.js — Backpressuring in streams', url: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams' },
        { label: 'MDN — WebSocket.bufferedAmount', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/bufferedAmount' },
      ],
      tags: ['backpressure', 'slow consumer', 'memory', 'coalescing'],
    },
    {
      id: 'rt-heartbeat-limits',
      priority: 'should',
      title: { id: 'Heartbeat dan batas koneksi', en: 'Heartbeats and connection limits' },
      summary: {
        id: 'Kirim ping berkala untuk mendeteksi koneksi mati, dan batasi jumlah koneksi per user.',
        en: 'Send periodic pings to detect dead connections, and limit connections per user.',
      },
      why: {
        id: 'Proxy dan load balancer sering memutus koneksi yang diam. Koneksi "zombie" juga terus memakan memori server.',
        en: 'Proxies and load balancers often cut idle connections, and "zombie" connections keep eating server memory.',
      },
      how: {
        id: [
          'Ping tiap 20–30 detik, lebih pendek dari idle timeout load balancer.',
          'Atur idle timeout load balancer agar cocok dengan koneksi panjang.',
          'Saat deploy, kuras koneksi secara bertahap supaya tidak semua client reconnect bersamaan.',
        ],
        en: [
          "Ping every 20–30 seconds, shorter than the load balancer's idle timeout.",
          'Configure load balancer idle timeouts for long-lived connections.',
          "During deploys, drain connections gradually so clients don't all reconnect at once.",
        ],
      },
      scenario: {
        id: 'Dashboard pelacakan armada truk sering "membeku" tanpa error. Penyebabnya, load balancer memutus koneksi WebSocket yang diam lebih dari 60 detik, sementara client tidak sadar koneksinya sudah mati. Ping setiap 25 detik menjaga koneksi tetap hidup dan membuat koneksi yang mati cepat terdeteksi.',
        en: 'A truck fleet tracking dashboard kept "freezing" without any error. The load balancer was closing WebSocket connections idle for more than 60 seconds, and the client never noticed the connection had died. A ping every 25 seconds keeps the connection alive and makes dead ones show up quickly.',
      },
      references: [
        { label: 'AWS — Application Load Balancers: connection idle timeout', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/application-load-balancers.html' },
        { label: 'RFC 6455 — The WebSocket Protocol', url: 'https://www.rfc-editor.org/rfc/rfc6455' },
      ],
      tags: ['heartbeat', 'ping', 'idle timeout', 'connection limit'],
    },
  ],
};
