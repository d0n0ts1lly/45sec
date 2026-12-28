// Связь судьи и экрана между устройствами: публичный MQTT-брокер, комната по коду.
const BROKER = 'wss://broker.emqx.io:8084/mqtt';

function connectRoom(room, role, onMessage, onStatus) {
  const base = `45sec-game/${room}/`;
  const other = role === 'judge' ? 'screen' : 'judge';
  const client = mqtt.connect(BROKER, { reconnectPeriod: 2000, connectTimeout: 8000 });
  client.on('connect', () => { client.subscribe(base + other, () => onStatus(true)); });
  client.on('close', () => onStatus(false));
  client.on('message', (_, payload) => onMessage(JSON.parse(payload.toString())));
  return data => { if (client.connected) client.publish(base + role, JSON.stringify(data)); };
}

function newRoomCode() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(8))].map(n => chars[n % chars.length]).join('');
}
