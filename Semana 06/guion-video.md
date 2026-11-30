# Guion del video: Dado Loco en Angular (Semana 6)

**Duración estimada:** 8 a 10 minutos. **Herramienta:** Kaltura.

Antes de grabar:

- En una terminal, desde `dado-loco`: `npm install` (si no lo has hecho) y luego `ng serve`. Abrir <http://localhost:4200>.
- En otra terminal: `npm run docs:serve` y abrir <http://localhost:8080>.
- Tener abiertos VS Code con la carpeta `dado-loco`, GitHub y el tablero de Trello.
- Recargar la página antes de empezar para partir con los datos iniciales.

Las **palabras en negrita** son las palabras clave de la pauta: menciónalas en voz alta.

---

## 1. Presentación (20 s)

**Pantalla:** página de inicio.

> Hola, soy María Donoso y les presento **Dado Loco**, una tienda online de juegos de mesa. Es la misma temática de la semana 3, ahora construida en **Angular 20**, con **pruebas unitarias en Jasmine y Karma** y **documentación generada con Compodoc**.

## 2. Estructura del proyecto en Angular (60 s)

**Pantalla:** VS Code, carpeta `src/app`.

> Pasé mis **HTML, CSS y Bootstrap a la estructura de Angular**: cada página es un componente dentro de `paginas`, y lo que se repite está en `componentes`.
> El **menú** está integrado una sola vez en `app.html` con el componente `encabezado`, junto al `router-outlet` y el pie, así que aparece en todas las páginas.
> Las rutas están en `app.routes.ts`. Los **datos estáticos** viven en **variables** de TypeScript en `datos.ts`, y los servicios `TiendaService` y `SesionService` los comparten entre páginas.

## 3. Diseño y responsividad (40 s)

**Pantalla:** recorrer el inicio y luego F12 → modo dispositivo (celular, tablet y PC).

> El **diseño** usa colores, logo e imágenes propias, con tema oscuro y dorado.
> Uso la **grilla de 12 columnas** de Bootstrap, así que el sitio se adapta a **3 tamaños de pantalla**: celular, tablet y escritorio. En celular el menú pasa a ser un botón hamburguesa.

## 4. Directivas y paso de datos (75 s)

**Pantalla:** Catálogo → filtrar por categoría → cambiar "Ordenar por" → buscar algo que no existe → abrir un juego.

> En el catálogo, las tarjetas se generan con **`*ngFor`**. Si la búsqueda no encuentra nada, aparece un mensaje con **`*ngIf`**.
> Este selector de orden usa **`[(ngModel)]`**: el select y la variable `orden` del componente se mantienen sincronizados.
> Cada tarjeta es el componente `ficha-producto`, que recibe el juego desde el componente padre con **`@Input`**: así **paso datos entre componentes**.
> Al abrir un juego, el id viaja en la **ruta** `/producto/:id`, y la cantidad se valida según el stock.

**Pantalla (VS Code):** `catalogo.html` (línea del `[(ngModel)]` y del `*ngFor`) y `ficha-producto.ts` (los `@Input`).

## 5. Formularios reactivos y validaciones (90 s)

**Pantalla:** Registro. Enviar vacío y luego probar errores uno por uno.

> Todos los formularios son **formularios reactivos**. En el **registro de usuarios**, si envío vacío, cada campo se marca en rojo con su mensaje. Solo la dirección es opcional.
> El correo debe tener **formato válido** y hay que tener **al menos 13 años**.
> La contraseña tiene **4 validaciones de seguridad**: mínimo 6 caracteres, máximo 18, al menos un número y al menos una mayúscula. Además, las dos contraseñas deben coincidir.
> Con datos válidos, el registro es exitoso. El botón Limpiar vacía el formulario.

**Pantalla (VS Code):** `registro.ts` (el `FormBuilder`) y `servicios/validadores.ts`.

**Pantalla:** Recuperar contraseña con un correo mal escrito y luego uno válido.

> En **recuperar contraseña** también se valida el correo. Es una simulación: no se envía ningún correo.

## 6. Roles: cliente (60 s)

**Pantalla:** Iniciar sesión con `cliente` / `Cliente123` → agregar juegos → carrito → confirmar compra → Mis compras → Mi perfil.

> La aplicación tiene **dos roles**. Si escribo una contraseña incorrecta, aparece un error. Ahora entro como **cliente**.
> El cliente agrega juegos al carrito, elige dirección y medio de pago y confirma. El **pago es simulado**: no hay WebPay, solo esta página de compra exitosa.
> En **Mis compras** ve su historial, y en **modificación de perfil** puede cambiar sus datos y su contraseña, con las mismas validaciones.

## 7. Roles: administrador (60 s)

**Pantalla:** Cerrar sesión → iniciar con `admin` / `Admin123` → panel de administración → editar un juego → agregar uno → cambiar el rol de un usuario → Ventas.

> Ahora entro como **administrador**: el menú cambia y no puede comprar.
> En el panel tiene el **mantenedor de productos e inventario**: puede agregar, modificar y eliminar juegos, con su formulario validado. También el **mantenedor de usuarios**, donde cambia roles o elimina cuentas.
> En Ventas ve todas las compras. Si un cliente intenta abrir `/admin`, el **guard** lo devuelve a la portada.

## 8. Pruebas unitarias (75 s)

**Pantalla:** terminal → `ng test` → se abre Chrome con el reporte de Karma.

> Las **pruebas unitarias** usan **Jasmine** para escribirlas y **Karma** para ejecutarlas en Chrome. Son **24 pruebas en 7 archivos**, y todas pasan.

**Pantalla (VS Code):** mostrar 2 o 3 archivos `.spec.ts`.

> Por ejemplo, `registro.spec.ts` prueba las validaciones del formulario; `login.spec.ts` prueba que cada rol llega a su página; `catalogo.spec.ts` prueba el `ngModel` del orden; y `tienda.service.spec.ts` prueba que el carrito no supere el stock y que la compra descuente el inventario.

## 9. Documentación con Compodoc (60 s)

**Pantalla (VS Code):** `tienda.service.ts` o `ficha-producto.ts` mostrando los comentarios.

> Documenté todo el código con comentarios **JSDoc**, usando las directivas **`@description`**, **`@param`**, **`@returns`** y **`@usageNotes`**.

**Pantalla:** terminal con `npm run docs:serve` → navegador en <http://localhost:8080>.

> Con **Compodoc** genero la documentación: aquí están los componentes, servicios, guards, rutas e interfaces, con sus descripciones y ejemplos de uso. Y en **Documentation coverage** se ve que el **100 %** del código está documentado.

## 10. Trabajo con Git y Trello, y cierre (30 s)

**Pantalla:** GitHub (historial de commits) → tablero de Trello.

> El avance está en **GitHub**, con un commit por cada etapa, y las tareas las organicé en **Trello**.
> Eso es Dado Loco en Angular. ¡Gracias!
