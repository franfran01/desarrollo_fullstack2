# Dado Loco 🎲 (Angular)

Tienda online de una PYME que vende juegos de mesa (Desarrollo Full Stack II, DSY2202).

Es el mismo sitio de la semana 3 (HTML, CSS y Bootstrap), pasado a **Angular 20**. Este proyecto se trabaja todas las semanas desde la semana 4; el avance de cada una queda en el historial de Git.

- **Semana 4** (actividad formativa 3): *Integrando un framework a nuestro FrontEnd*.
- **Semana 5** (actividad formativa 4): *Implementando pruebas unitarias*: formularios reactivos, validaciones, eventos y pruebas con Jasmine y Karma.
- **Semana 6** (actividad sumativa 2): *Aplicando calidad a nuestro desarrollo FrontEnd*: documentación con Compodoc, más pruebas unitarias y `ngModel`.
- **Semanas 7 y 8**: consumo de JSON con HttpClient y API REST con GET, POST, PUT y DELETE.
- **Semana 9** (Evaluación Final Transversal): usuarios y pedidos también pasan a la API, la sesión se mantiene al recargar y queda todo listo para la entrega (ver "Examen final").

## Cómo ejecutarlo

Necesitas Node.js y Angular CLI (`npm install -g @angular/cli`). Desde esta carpeta:

```bash
npm install
```

En dos terminales, primero la API REST y luego Angular:

```bash
npm run api
```

```bash
ng serve
```

Luego abre <http://localhost:4200/>. `ng serve` envía las llamadas a `/api` hacia la API (puerto 3000) con `proxy.conf.json`. La carpeta `node_modules` no se sube a Git ni va en el ZIP: `npm install` la vuelve a crear.

### Cuentas de prueba

| Rol | Usuario | Contraseña | Qué puede hacer |
|---|---|---|---|
| Cliente | `cliente` | `Cliente123` | Comprar, ver sus compras y editar su perfil |
| Administrador | `admin` | `Admin123` | Gestionar productos, inventario y usuarios, y ver todas las ventas |

Los **productos, eventos, usuarios y pedidos** vienen de la API REST (`api/db.json`) y todos los cambios (registro, perfil, compras, stock y administración) se guardan en ese archivo. Solo el carrito vive en memoria. La sesión se recuerda en `sessionStorage`: sigue al recargar la página y se cierra al cerrar la pestaña.

Para volver a los datos iniciales (por ejemplo, antes de grabar el video o de armar el ZIP), con la API detenida:

```bash
npm run reset:api
```

Copia `api/db.inicial.json` sobre `api/db.json`. Las pruebas unitarias usan `db.inicial.json`, así que no fallan aunque `db.json` haya cambiado.

## API REST (semanas 8 y 9)

`server.js` es el backend: Node puro, sin dependencias. Expone cada colección de `api/db.json` como API REST y, en el mismo puerto, sirve la app compilada (`dist/`).

| Método | Ruta | Uso en la app |
|---|---|---|
| GET | `/api/productos`, `/api/productos/:id` | Carga del catálogo al iniciar (`TiendaService.cargarProductos`) |
| POST | `/api/productos` | Agregar juego en `/admin` (`guardarProducto` sin id) |
| PUT | `/api/productos/:id` | Modificar juego en `/admin` (`guardarProducto` con id) |
| DELETE | `/api/productos/:id` | Eliminar juego en `/admin` (`eliminarProducto`) |
| GET | `/api/eventos` | Página `/eventos` |
| GET | `/api/usuarios` | Carga de las cuentas al iniciar, para el login (`SesionService.cargarUsuarios`) |
| POST | `/api/usuarios` | Registro en `/registro` (`registrar`) |
| PUT | `/api/usuarios/:id` | Modificar perfil en `/perfil` y cambiar el rol en `/admin` (`actualizarUsuario`) |
| DELETE | `/api/usuarios/:id` | Eliminar una cuenta en `/admin` (`eliminarUsuario`) |
| GET | `/api/pedidos` | Historial `/historial` y total vendido en `/admin` (`TiendaService.cargarPedidos`) |
| POST | `/api/pedidos` | Compra simulada en `/carrito` (`confirmarCompra`); después descuenta el stock con PUT `/api/productos/:id` |

Prueba de la API: `npm run test:api`.

## Docker

El `Dockerfile` tiene dos etapas: la primera instala dependencias y compila con `ng build`, y la segunda deja solo `server.js`, `api/` y la carpeta compilada, sobre `node:22-alpine`. `.dockerignore` deja fuera `node_modules`, `dist` y otros archivos que no se necesitan.

Con Docker Desktop abierto:

```bash
docker build -t dadoloco .
```

```bash
docker run -p 80:80 dadoloco
```

Luego abre <http://localhost/>. El servidor usa el puerto de la variable `PORT` si existe. El examen no pide desplegar en la nube, así que Docker es opcional.

## De HTML a componentes

Cada HTML de la semana 3 pasó a ser un componente con su ruta. Las 4 páginas de categoría y la de producto ahora son **un solo componente cada una** que recibe los datos por la ruta.

| Semana 3 | Semana 4 (ruta) | Componente |
|---|---|---|
| `index.html` | `/` | `paginas/inicio` |
| `catalogo.html` | `/catalogo` | `paginas/catalogo` |
| `estrategia.html`, `familiares.html`, `cartas.html`, `cooperativos.html` | `/categoria/:nombre` | `paginas/categoria` (uno solo) |
| `producto.html?id=...` | `/producto/:id` | `paginas/producto` |
| `carrito.html` | `/carrito` | `paginas/carrito` |
| Mensaje de compra dentro del carrito | `/compra-exitosa` | `paginas/compra-exitosa` |
| `login.html` | `/login` | `paginas/login` |
| `registro.html` | `/registro` | `paginas/registro` |
| `recuperar.html` | `/recuperar` | `paginas/recuperar` |
| `perfil.html` | `/perfil` (con sesión) | `paginas/perfil` |
| `historial.html` | `/historial` (con sesión) | `paginas/historial` |
| `admin.html` | `/admin` (solo administrador) | `paginas/admin` |
| Menú y pie repetidos en cada HTML | Se escriben una vez | `componentes/encabezado`, `componentes/pie` |
| Tarjeta de producto armada con `innerHTML` | Componente reutilizable con `@Input` | `componentes/ficha-producto` |

## Estructura

```
src/
├── index.html                 Solo <app-root>; Bootstrap ya no va por CDN
├── styles.css                 Estilos de la semana 3 (globales)
└── app/
    ├── app.ts / app.html      Menú + <router-outlet> + pie
    ├── app.routes.ts          Rutas de todas las páginas
    ├── datos/datos.ts         Interfaces y datos fijos: categorías y medios de pago
    ├── servicios/
    │   ├── tienda.service.ts  Productos, eventos, carrito y pedidos (API REST)
    │   ├── sesion.service.ts  Usuarios, sesión y rol (API REST)
    │   ├── sesion.guard.ts    Protege /perfil, /historial y /admin
    │   ├── validadores.ts     Validadores de los formularios reactivos
    │   └── peso.pipe.ts       Formato $39.990
    ├── componentes/           Encabezado, pie y tarjeta de producto
    └── paginas/               Una carpeta por página (ver tabla anterior)
public/img/                    Imágenes de categorías y juegos
api/db.json                    Datos de la API (productos, eventos, usuarios y pedidos)
api/db.inicial.json            Copia limpia de los datos (npm run reset:api)
server.js                      API REST sin dependencias
```

## Requisitos de la semana 4

| Requisito | Dónde |
|---|---|
| Proyecto nuevo en Angular con un componente por HTML | `src/app/paginas/` y `app.routes.ts` |
| HTML y CSS adaptados | Cada `.html` de `paginas/` tiene solo el contenido del `<main>`; los estilos están en `src/styles.css` |
| Bootstrap reconocido por el proyecto | `npm install bootstrap` y rutas de CSS y JS en `angular.json` (`styles` y `scripts`, en `build` y `test`) |
| Datos estáticos en variables del `.ts` | `datos/datos.ts` y los servicios |
| `*ngIf` | Agotado / últimas unidades, carrito vacío, menú según el rol, mensajes, "no encontrado", columnas solo para el admin |
| `*ngFor` | Categorías del inicio y del menú, tarjetas de juegos, filas del carrito, historial y tablas de administración |
| `[(ngModel)]` | Se usó en la semana 4; en la semana 5 los formularios pasaron a ser reactivos. En la semana 6 vuelve en el selector de orden del catálogo (ver abajo) |
| Pasar datos entre páginas | Parámetros de ruta (`/producto/:id`, `/categoria/:nombre`), `queryParams` (`/login?volver=/carrito`) y `NavigationExtras` con `state` (el carrito envía el pedido a `/compra-exitosa`) |
| Sin validaciones ni JS de formularios | No se copiaron `validaciones.js`, `formulario.js` ni los JS por página |

## Requisitos de la semana 5

| Requisito | Dónde |
|---|---|
| Todos los formularios pasan a formularios reactivos | `ReactiveFormsModule` con `FormBuilder`/`FormGroup` en registro, login, recuperar, perfil, carrito (despacho y pago), producto (cantidad), catálogo (buscador y filtro) y administración (productos). Ya no queda ningún `ngModel` |
| Ningún campo vacío o nulo, salvo la dirección | Validador `obligatorio` (también rechaza textos con solo espacios); `direccion` no tiene validaciones |
| Correo con formato de email | Validador `correo` (exige dominio, ej. `nombre@correo.cl`) |
| Las dos contraseñas iguales | Validador de grupo `camposIguales('clave', 'repetir')` |
| Contraseña con al menos un número y una mayúscula | Validador `claveSegura` |
| Contraseña de 6 a 18 caracteres | `Validators.minLength(6)` y `Validators.maxLength(18)` |
| Mínimo 13 años para registrarse | Validador `edadMinima(13)` sobre la fecha de nacimiento |
| Botones Enviar y Limpiar | Registro: `(ngSubmit)="enviar()"` y `(click)="limpiar()"` (`formulario.reset()`) |
| Eventos | `(ngSubmit)`, `(click)` y `(change)` (cantidad del carrito y rol de usuario en administración) |
| Mensajes de error | Bajo cada campo, con las clases `is-invalid` / `invalid-feedback` de Bootstrap, al salir del campo o al intentar enviar |
| 2 pruebas unitarias o más | `registro.spec.ts` (7 pruebas) y `validadores.spec.ts` (2 pruebas) |

Todos los validadores están en `src/app/servicios/validadores.ts`.

## Pruebas unitarias

```bash
ng test
```

Usa **Jasmine** (para escribir las pruebas) y **Karma** (las ejecuta en Chrome). Para correrlas una sola vez, sin dejar el navegador abierto:

```bash
ng test --watch=false --browsers=ChromeHeadless
```

Son **36 pruebas en 8 archivos** (más la de la API con `npm run test:api`):

| Archivo | Qué prueba |
|---|---|
| `app.spec.ts` | La app se crea y muestra el logo en el menú |
| `paginas/registro/registro.spec.ts` | Formulario vacío inválido y dirección opcional; contraseñas distintas; largo, número y mayúscula de la contraseña; formato del correo; menos de 13 años; enviar un formulario inválido marca los errores y no registra; registro exitoso y botón Limpiar |
| `paginas/login/login.spec.ts` | Datos incorrectos muestran error y no inician sesión; el administrador va a `/admin` y el cliente a `/catalogo`; vuelve a la página que pidió sesión solo si es una ruta propia |
| `paginas/catalogo/catalogo.spec.ts` | Muestra los 12 juegos con `*ngFor` y filtra por categoría; mensaje de `*ngIf` sin resultados; el select con `[(ngModel)]` reordena la lista |
| `servicios/tienda.service.spec.ts` | Carga de productos y eventos con GET; agregar con POST, modificar con PUT y eliminar con DELETE; si la API falla el catálogo no cambia; precio con descuento; el carrito no supera el stock; la compra guarda el pedido con POST y después descuenta el stock con PUT; sin carrito o con la API caída no hay pedido; el número de pedido sigue a los ya guardados |
| `servicios/sesion.service.spec.ts` | Lee las cuentas con GET e inicia sesión con usuario o correo; la sesión sigue al recargar; no registra usuarios o correos repetidos; el perfil se guarda con PUT; el administrador elimina cuentas con DELETE |
| `servicios/sesion.guard.spec.ts` | Sin sesión envía al login; el cliente no entra a la administración; el administrador sí |
| `servicios/validadores.spec.ts` | Cálculo de la edad antes y después del cumpleaños; un campo con solo espacios cuenta como vacío |

## Documentación (Compodoc)

Todo el código está documentado con comentarios **JSDoc** (`/** ... */`) usando las directivas `@description`, `@param`, `@returns` y `@usageNotes`. La documentación se genera con **Compodoc**, que ya viene instalado en el proyecto (`devDependencies`), así que no hace falta instalarlo globalmente.

Para generarla en la carpeta `documentation/`:

```bash
npm run docs
```

Para generarla y abrirla en el navegador en <http://localhost:8080>:

```bash
npm run docs:serve
```

Ahí se ven los componentes, servicios, guards, pipes, interfaces, rutas y un reporte de cobertura de documentación (*Documentation coverage*), que queda en **100 %**. La carpeta `documentation/` se genera, así que no se sube a Git.

## Requisitos de la semana 6

| Requisito | Dónde |
|---|---|
| Interfaz adaptada a 3 tamaños o más con la grilla de 12 columnas | Clases `col-12`, `col-sm-*`, `col-md-*`, `col-lg-*` y `row-cols-*` de Bootstrap en todas las páginas; probado en celular (375 px), tablet (768 px) y escritorio (1280 px) |
| Angular en su versión actual | Angular 20 con componentes standalone |
| Formularios reactivos con validaciones | Ver "Requisitos de la semana 5" |
| Contraseña con 4 validaciones de seguridad o más | Mínimo 6 caracteres, máximo 18, al menos un número y al menos una mayúscula (`reglasClave` en `validadores.ts`) |
| Variables y directivas `*ngIf`, `*ngFor` y `[(ngModel)]` | Datos en `datos.ts` y servicios; `*ngIf` y `*ngFor` en todas las páginas; `[(ngModel)]` en el orden del catálogo (`paginas/catalogo`) |
| Pasar datos entre componentes | `@Input` en `ficha-producto` (lo usan inicio, catálogo y categoría), parámetros de ruta, `queryParams` y `NavigationExtras` |
| Menú integrado | `componentes/encabezado`, incluido una sola vez en `app.html`, con menú desplegable de categorías y opciones según el rol |
| 2 roles o más | Cliente y administrador (ver "Cuentas de prueba"), con `sesionGuard` y `adminGuard` |
| Inicio de sesión, registro, recuperar contraseña y modificar perfil | `/login`, `/registro`, `/recuperar` y `/perfil` |
| Páginas internas de la temática | Catálogo, categorías, detalle, carrito, compra exitosa (pago simulado), historial y administración (mantenedor de productos, inventario y usuarios) |
| Pago simulado, sin WebPay | El carrito confirma y `/compra-exitosa` muestra el pedido; no se cobra nada |
| 4 pruebas unitarias o más | Ver "Pruebas unitarias" |
| Documentación con la librería solicitada | Compodoc, con JSDoc en todo el código (ver "Documentación") |
| Trabajo en Git | Un commit por avance en el repositorio; tareas en Trello (`docs/tareas-trello.md`) |

## Examen final (semana 9)

Cómo cubre el proyecto cada criterio de la pauta de la Evaluación Final Transversal:

| # | Criterio de la pauta | Dónde |
|---|---|---|
| 1 | Trabajo colaborativo y Git | Historial con un commit por semana en GitHub; tareas en Trello (`docs/tareas-trello.md`). El profesor indicó que no hace falta desplegar en la nube |
| 2 | Front-end en 3 tamaños de pantalla | Grilla de 12 columnas de Bootstrap (`col-12`, `col-sm-*`, `col-md-*`, `col-lg-*`); probado en celular (375 px), tablet (768 px) y escritorio (1280 px) |
| 3 | Todas las pantallas y formularios con validaciones en Angular | `/login`, `/registro`, `/recuperar`, `/perfil` y las páginas de la tienda; formularios reactivos con los validadores de `validadores.ts` |
| 4 | Diseño con CSS | `src/styles.css`: nombre, logo, paleta oscura con dorado, imágenes propias y distribución en grilla |
| 5 | Lógica de negocio con 2 roles y consumo de JSON | Cliente (compra, historial, perfil) y administrador (productos, inventario, usuarios y ventas), con `sesionGuard` y `adminGuard`. Todos los datos se leen y guardan en `api/db.json` con GET, POST, PUT y DELETE |
| 6 | 6 pruebas unitarias con Jasmine y Karma | 36 pruebas en 8 archivos (ver "Pruebas unitarias") |
| 7 | Documentación con librerías | Compodoc con JSDoc en todo el código: 100 % de cobertura (ver "Documentación") |

El guion del video está en `docs/guion-video.md`.

## Entrega (ZIP)

Antes de comprimir, deja los datos limpios con `npm run reset:api`. Comprime la carpeta del proyecto **sin** `node_modules`, `dist`, `.angular` ni `documentation`: se vuelven a crear con `npm install`, `ng build` y `npm run docs`. Incluye `server.js`, `api/` (los JSON), `LIBRERIAS.txt` (librerías adicionales, documentación y backend consumido), `docs/`, `Dockerfile` y `.dockerignore`.

En el AVA, junto al ZIP, comparte los links de Git, Trello y el video.

## Tecnologías

Angular 20 (componentes standalone), TypeScript, HTML5, CSS3 y Bootstrap 5.3.
