// Prueba de la API REST de server.js sobre una copia de db.json. Ejecutar: npm run test:api
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

process.env.DB = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dado-')), 'db.json');
fs.copyFileSync(path.join(__dirname, 'api', 'db.inicial.json'), process.env.DB);
const servidor = require('./server');

test('GET, POST, PUT y DELETE sobre la API REST', async () => {
  await new Promise((ok) => servidor.listen(0, ok));
  const base = `http://localhost:${servidor.address().port}/api/productos`;
  const pedir = (url, method = 'GET', body) =>
    fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  try {
    const lista = await (await pedir(base)).json();
    assert.ok(lista.length > 0);

    assert.strictEqual((await pedir(base, 'POST', { id: 'nuevo', nombre: 'Nuevo' })).status, 201);
    assert.strictEqual((await pedir(base, 'POST', { id: 'nuevo' })).status, 409);
    assert.strictEqual((await (await pedir(`${base}/nuevo`, 'PUT', { nombre: 'Editado' })).json()).nombre, 'Editado');
    assert.strictEqual((await pedir(`${base}/nuevo`, 'DELETE')).status, 200);
    assert.strictEqual((await pedir(`${base}/nuevo`)).status, 404);
    assert.strictEqual((await pedir(base, 'POST', [1])).status, 400);
    assert.strictEqual((await (await pedir(base)).json()).length, lista.length);

    // Dos PUT al mismo tiempo (como al confirmar una compra de varios juegos) no se pisan
    const [a, b] = lista;
    await Promise.all([pedir(`${base}/${a.id}`, 'PUT', { ...a, stock: 77 }), pedir(`${base}/${b.id}`, 'PUT', { ...b, stock: 88 })]);
    assert.strictEqual((await (await pedir(`${base}/${a.id}`)).json()).stock, 77);
    assert.strictEqual((await (await pedir(`${base}/${b.id}`)).json()).stock, 88);

    // Usuarios y pedidos también son colecciones de la API
    assert.ok((await (await pedir(base.replace('productos', 'usuarios'))).json()).some((u) => u.rol === 'admin'));
    assert.ok(Array.isArray(await (await pedir(base.replace('productos', 'pedidos'))).json()));
  } finally {
    servidor.close();
  }
});
