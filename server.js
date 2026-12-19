// Backend de Dado Loco: API REST sobre api/db.json y, en el mismo puerto, la app Angular compilada.
// Sin dependencias, solo Node. Uso: `node server.js` (puerto 3000, o el de la variable PORT).
//   GET    /api/productos        lista       GET /api/productos/catan  uno
//   POST   /api/productos        agrega      PUT /api/productos/catan  reemplaza
//   DELETE /api/productos/catan  elimina     (igual para /api/eventos, /api/usuarios y /api/pedidos)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const DB = process.env.DB || path.join(__dirname, 'api', 'db.json');
const WEB = path.join(__dirname, 'dist', 'dado-loco', 'browser');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };

const leer = () => JSON.parse(fs.readFileSync(DB, 'utf8'));
const escribir = (db) => fs.writeFileSync(DB, JSON.stringify(db, null, 2) + '\n');

function responder(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(datos === undefined ? '' : JSON.stringify(datos));
}

function cuerpo(req) {
  return new Promise((ok, falla) => {
    let texto = '';
    req.on('data', (parte) => (texto += parte));
    req.on('end', () => { try { ok(JSON.parse(texto || '{}')); } catch (e) { falla(e); } });
  });
}

async function api(req, res, coleccion, id) {
  // Primero se recibe el cuerpo y recién después se lee el archivo: así dos pedidos simultáneos
  // (por ejemplo, varios PUT de stock al confirmar una compra) no se pisan entre sí.
  let datos;
  if (req.method === 'POST' || req.method === 'PUT') {
    try { datos = await cuerpo(req); } catch { return responder(res, 400, { error: 'JSON inválido' }); }
    if (typeof datos !== 'object' || Array.isArray(datos) || datos === null) return responder(res, 400, { error: 'Se espera un objeto' });
  }

  const db = leer();
  const lista = db[coleccion];
  if (!Array.isArray(lista)) return responder(res, 404, { error: `No existe /api/${coleccion}` });
  const i = id === undefined ? -1 : lista.findIndex((x) => String(x.id) === id);
  if (id !== undefined && i < 0 && req.method !== 'POST') return responder(res, 404, { error: 'No encontrado' });

  if (req.method === 'GET') return responder(res, 200, id === undefined ? lista : lista[i]);
  if (req.method === 'DELETE') { lista.splice(i, 1); escribir(db); return responder(res, 200, {}); }

  if (req.method === 'POST' && id === undefined) {
    if (datos.id === undefined) datos.id = Math.max(0, ...lista.map((x) => Number(x.id) || 0)) + 1;
    if (lista.some((x) => String(x.id) === String(datos.id))) return responder(res, 409, { error: 'El id ya existe' });
    lista.push(datos); escribir(db); return responder(res, 201, datos);
  }
  if (req.method === 'PUT' && id !== undefined) {
    lista[i] = { ...datos, id: lista[i].id }; escribir(db); return responder(res, 200, lista[i]);
  }
  responder(res, 405, { error: 'Método no permitido' });
}

function estatico(req, res, ruta) {
  let archivo = path.join(WEB, path.normalize(decodeURIComponent(ruta)));
  if (!archivo.startsWith(WEB) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) {
    archivo = path.join(WEB, 'index.html'); // rutas de Angular (ej. /producto/catan) las resuelve el router
  }
  if (!fs.existsSync(archivo)) return responder(res, 404, { error: 'Falta compilar la app: ng build' });
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
  fs.createReadStream(archivo).pipe(res);
}

const servidor = http.createServer((req, res) => {
  const ruta = new URL(req.url, 'http://x').pathname;
  const partes = ruta.split('/').filter(Boolean);
  if (partes[0] === 'api' && partes.length >= 2 && partes.length <= 3) {
    return api(req, res, partes[1], partes[2]).catch(() => responder(res, 500, { error: 'Error del servidor' }));
  }
  estatico(req, res, ruta);
});

if (require.main === module) {
  const puerto = process.env.PORT || 3000;
  servidor.listen(puerto, () => console.log(`Dado Loco en http://localhost:${puerto} (API en /api)`));
}
module.exports = servidor;
