# Guion del video — Dado Loco (Evaluación Final Transversal)

Duración sugerida: entre 10 y 15 minutos. Se graba en Kaltura, compartiendo la pantalla.

## Antes de grabar

1. Detén la API si está corriendo y deja los datos limpios:

   ```bash
   npm run reset:api
   ```

2. En una terminal, inicia la API:

   ```bash
   npm run api
   ```

3. En otra terminal, inicia Angular:

   ```bash
   ng serve
   ```

4. Ten abiertos el navegador en <http://localhost:4200>, VS Code con el proyecto y `api/db.json` (para mostrar cómo cambia).
5. Prepara los datos de un usuario nuevo para el registro (por ejemplo `juanito`, `juanito@correo.cl`, `Juanito123`, mayor de 13 años).
6. Cierra notificaciones y pestañas que no uses. Sube un poco el zoom del navegador y del editor para que se lea bien.

## 1. Presentación (≈1 min)

- Nombre, asignatura (Desarrollo Full Stack II, DSY2202) y tema: **Dado Loco**, tienda online de una PYME de juegos de mesa.
- Tecnologías: Angular 20 con componentes standalone, HTML, CSS, Bootstrap 5 y una API REST en Node que guarda los datos en un archivo JSON.
- Los 2 roles: **cliente** (compra y ve sus compras) y **administrador** (gestiona productos, inventario y usuarios, y ve las ventas).

## 2. Diseño y responsive (≈1,5 min) — criterios 2 y 4

- Recorre la portada: nombre, logo, colores (tema oscuro con dorado), imágenes, categorías, destacados y "Visítanos".
- Abre las herramientas del navegador (F12, modo dispositivo) y muestra **3 tamaños**: celular (375 px), tablet (768 px) y escritorio. Enseña cómo el menú se vuelve un botón y las tarjetas cambian de columnas.
- Di que se usa la grilla de 12 columnas de Bootstrap (`col-12`, `col-md-*`, `col-lg-*`) y que los estilos propios están en `src/styles.css`.

## 3. Navegación como visitante (≈1,5 min) — criterio 3

- Catálogo: buscador, filtro por categoría y "Ordenar por" (`[(ngModel)]`).
- Una categoría (`/categoria/estrategia`) y el detalle de un juego (`/producto/catan`): precio con descuento, stock, "últimas unidades" y un juego agotado (Hanabi).
- Eventos (`/eventos`): vienen de `GET /api/eventos`.
- Intenta entrar a `/perfil` sin sesión: el guard te envía al login.

## 4. Formularios y validaciones (≈2,5 min) — criterio 3

- **Registro**: pulsa Enviar vacío para mostrar todos los errores. Luego muestra:
  - Correo sin dominio (`ana@correo`).
  - Las **4 validaciones de contraseña**: mínimo 6 caracteres, máximo 18, al menos un número y al menos una mayúscula.
  - Contraseñas que no coinciden.
  - Fecha de alguien menor de 13 años.
  - Botón Limpiar.
  - Registra el usuario nuevo y **muestra en `api/db.json` que apareció en `usuarios`** (POST).
- **Recuperar contraseña**: correo inválido y luego uno válido (mensaje simulado).
- **Inicio de sesión**: primero con datos incorrectos, después con el usuario recién creado.

## 5. Rol cliente (≈2 min) — criterio 5

- **Modificar perfil**: cambia el nombre o la dirección, guarda y muéstralo en `db.json` (PUT). Recarga la página: la sesión se mantiene.
- Agrega 2 juegos al carrito, cambia la cantidad y quita uno.
- Confirma la compra con dirección y medio de pago: el pago es **simulado**, no hay WebPay ni se guardan datos de pago.
- Página de compra exitosa y **Mis compras**.
- En `db.json`: el pedido nuevo en `pedidos` (POST) y el stock descontado en `productos` (PUT).
- Cierra sesión.

## 6. Rol administrador (≈2 min) — criterio 5

- Entra con `admin` / `Admin123`: va directo a `/admin`.
- Resumen: juegos, agotados, usuarios y total vendido.
- **Mantenedor de productos**: agrega un juego (POST), edítalo cambiando precio o stock (PUT) y elimínalo (DELETE), mostrando `db.json` después de cada paso.
- **Usuarios**: cambia el rol del usuario de prueba (PUT) y elimínalo (DELETE). Muestra que no puede borrar su propia cuenta.
- **Ventas** (`/historial`): ve los pedidos de todos los clientes.
- Muestra que el administrador no ve el carrito ni los botones de compra.

## 7. Código y consumo del JSON (≈1,5 min) — criterio 5

- `api/db.json`: las 4 colecciones (productos, eventos, usuarios y pedidos).
- `server.js`: la API REST con GET, POST, PUT y DELETE, sin librerías externas.
- `proxy.conf.json`: `ng serve` envía `/api` al puerto 3000.
- `servicios/tienda.service.ts` y `servicios/sesion.service.ts`: llamadas con `HttpClient`.
- `app.config.ts`: al iniciar se cargan productos, usuarios y pedidos.
- `servicios/sesion.guard.ts`: `sesionGuard` y `adminGuard`.
- `servicios/validadores.ts`: validadores de los formularios.

## 8. Pruebas unitarias (≈1,5 min) — criterio 6

- Ejecuta:

  ```bash
  ng test
  ```

- Muestra en Chrome (Karma) las **36 pruebas en verde**.
- Abre 2 o 3 archivos `.spec.ts` y explica qué prueban, por ejemplo:
  - `registro.spec.ts`: validaciones del formulario.
  - `tienda.service.spec.ts`: GET, POST, PUT y DELETE con `HttpTestingController`.
  - `sesion.guard.spec.ts`: permisos de cada rol.
- Menciona que las pruebas usan `api/db.inicial.json`, por eso no dependen de los cambios que hiciste en la demo.
- Opcional: `npm run test:api` para la prueba del backend.

## 9. Documentación (≈1 min) — criterio 7

- Ejecuta:

  ```bash
  npm run docs:serve
  ```

- Abre <http://localhost:8080>: componentes, servicios, guards, rutas y el reporte **Documentation coverage al 100 %**.
- Muestra un comentario JSDoc en el código (`@description`, `@param`, `@returns`, `@usageNotes`).
- Menciona `LIBRERIAS.txt` (Bootstrap y Compodoc, la documentación y el backend consumido) y el `README.md`.

## 10. Git y Trello (≈30 s) — criterio 1

- GitHub: historial con un commit por semana.
- Trello: tablero con las listas Iniciado, Proceso, No terminado por dificultades y Terminado.

## 11. Cierre (≈20 s)

- Resume: 2 roles, todas las páginas con validaciones, datos en JSON con una API REST, 36 pruebas unitarias y documentación al 100 %.

## Después de grabar

1. Detén la API y ejecuta `npm run reset:api` para dejar los datos limpios.
2. Arma el ZIP sin `node_modules`, `dist`, `.angular` ni `documentation`.
3. Sube a la AVA el ZIP y los links de GitHub, Trello y el video.
