import express from 'express';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const app = express();
const publicDir = fileURLToPath(new URL('./public/', import.meta.url));
const buildings = new Set(['A', 'B', 'C', 'D']);
app.disable('x-powered-by');
app.use(express.json({ limit: '4kb' }));
app.get('/', (_req, res) => res.sendFile('index.html', { root: publicDir }));

app.post('/api/ofertas', (req, res) => {
  const { producto, precio, edificio, cierre } = req.body ?? {};
  const name = typeof producto === 'string' ? producto.trim() : '';
  const amount = typeof precio === 'string' && /^\d{1,4}(\.\d{1,2})?$/.test(precio) ? Number(precio) : NaN;
  const errors = {};
  if (!name || name.length > 60) errors.producto = 'Escribe un producto de hasta 60 caracteres.';
  if (!Number.isFinite(amount) || amount <= 0) errors.precio = 'Indica un precio mayor que cero, con hasta dos decimales.';
  if (!buildings.has(edificio)) errors.edificio = 'Selecciona un edificio.';
  if (typeof cierre !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(cierre)) {
    errors.cierre = 'Agrega la hora de cierre antes de publicar.';
  }
  if (Object.keys(errors).length) return res.status(422).json({ errors });
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(now);
  const local = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  res.set('Cache-Control', 'no-store').status(201).json({
    id: randomUUID(), producto: name, precio: amount, edificio, cierre,
    fecha: [local.year, local.month, local.day].join('-'),
    hora: [local.hour, local.minute].join(':'), version: '0.2.0', modo: 'demostracion'
  });
});

if (!process.env.VERCEL) app.use(express.static(publicDir));
app.use((err, _req, res, _next) => {
  const code = [400, 413].includes(err.status) ? err.status : 500;
  res.status(code).json({ mensaje: code === 500 ? 'No se pudo validar la oferta.' : 'La solicitud no es válida.' });
});
if (!process.env.VERCEL && process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(process.env.PORT || 3000, () => console.log('DVE listo para demostración.'));
}
export default app;
