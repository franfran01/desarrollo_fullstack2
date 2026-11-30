/**
 * Datos estáticos de la tienda Dado Loco. Son los mismos datos de la semana 3,
 * ahora como variables de TypeScript con su tipo. Los servicios parten desde aquí.
 */

/**
 * Categoría de juegos (estrategia, familiares, cartas o cooperativos).
 */
export interface Categoria {
  /** Identificador que se usa en la URL, por ejemplo `estrategia` en `/categoria/estrategia`. */
  id: string;
  /** Nombre visible de la categoría. */
  nombre: string;
  /** Emoji que acompaña al nombre en el menú. */
  emoji: string;
  /** Texto corto que se muestra en la portada y en la página de la categoría. */
  descripcion: string;
  /** Ruta de la imagen dentro de `public/`. */
  imagen: string;
}

/**
 * Juego de mesa que se vende en la tienda.
 */
export interface Producto {
  /** Identificador único que se usa en la URL `/producto/:id`. */
  id: string;
  /** Nombre comercial del juego. */
  nombre: string;
  /** Id de la {@link Categoria} a la que pertenece. */
  categoria: string;
  /** Precio normal en pesos chilenos, sin descuento. */
  precio: number;
  /** Porcentaje de descuento (0 a 90). */
  descuento: number;
  /** Unidades disponibles. Con 0 el juego aparece como agotado. */
  stock: number;
  /** Ruta de la imagen dentro de `public/`. */
  imagen: string;
  /** Descripción que se muestra en el detalle del juego. */
  descripcion: string;
}

/**
 * Cuenta de la tienda. Hay dos roles: `cliente` (compra y ve sus pedidos)
 * y `admin` (gestiona productos, inventario y usuarios, y ve todas las ventas).
 */
export interface Usuario {
  /** Nombre de usuario con el que se inicia sesión. No se puede cambiar. */
  usuario: string;
  /** Nombre completo. */
  nombre: string;
  /** Correo electrónico; también sirve para iniciar sesión. */
  correo: string;
  /** Contraseña (en texto plano solo porque es una demo sin backend). */
  clave: string;
  /** Rol que define qué páginas y acciones puede usar. */
  rol: 'admin' | 'cliente';
  /** Dirección de despacho; es opcional y puede quedar vacía. */
  direccion: string;
  /** Fecha de nacimiento en formato `AAAA-MM-DD` (solo cuentas registradas). */
  fecha?: string;
}

/**
 * Línea guardada en el carrito: qué juego y cuántas unidades.
 */
export interface ItemCarrito {
  /** Id del {@link Producto}. */
  id: string;
  /** Unidades elegidas. */
  cantidad: number;
}

/**
 * Compra confirmada (simulada, sin cobro real).
 */
export interface Pedido {
  /** Número correlativo del pedido, desde 1001. */
  numero: number;
  /** Usuario que hizo la compra. */
  usuario: string;
  /** Fecha y hora de la compra. */
  fecha: Date;
  /** Dirección de despacho indicada en el carrito. */
  direccion: string;
  /** Medio de pago elegido (ver {@link MEDIOS_PAGO}). */
  pago: string;
  /** Juegos comprados con el precio final que se pagó por cada uno. */
  items: { nombre: string; precio: number; cantidad: number }[];
  /** Total pagado. */
  total: number;
}

/** Las cuatro categorías de la tienda, en el orden en que aparecen en el menú. */
export const CATEGORIAS: Categoria[] = [
  { id: 'estrategia', nombre: 'Estrategia', emoji: '♟️', descripcion: 'Planifica, negocia y conquista. Juegos para mentes tácticas.', imagen: 'img/cat-estrategia.svg' },
  { id: 'familiares', nombre: 'Familiares', emoji: '👨‍👩‍👧', descripcion: 'Diversión para todas las edades, ideal para juntarse en familia.', imagen: 'img/cat-familiares.svg' },
  { id: 'cartas', nombre: 'Cartas', emoji: '🃏', descripcion: 'Partidas rápidas y portátiles para llevar a cualquier parte.', imagen: 'img/cat-cartas.svg' },
  { id: 'cooperativos', nombre: 'Cooperativos', emoji: '🤝', descripcion: 'Todos contra el juego: ganan o pierden en equipo.', imagen: 'img/cat-cooperativos.svg' },
];

/** Medios de pago que se pueden elegir en el carrito (el pago es simulado). */
export const MEDIOS_PAGO: string[] = ['Tarjeta de débito', 'Tarjeta de crédito', 'Transferencia'];

/**
 * Catálogo inicial. {@link TiendaService} trabaja sobre una copia,
 * así que al recargar la página el catálogo vuelve a estos datos.
 */
export const PRODUCTOS_INICIALES: Producto[] = [
  { id: 'catan', nombre: 'Catan', categoria: 'estrategia', precio: 39990, descuento: 10, stock: 8, imagen: 'img/catan.webp', descripcion: 'Coloniza una isla, comercia recursos y construye caminos y ciudades. De 3 a 4 jugadores.' },
  { id: 'carcassonne', nombre: 'Carcassonne', categoria: 'estrategia', precio: 29990, descuento: 0, stock: 5, imagen: 'img/carcassonne.webp', descripcion: 'Arma el paisaje medieval loseta a loseta y coloca a tus seguidores en ciudades y caminos.' },
  { id: 'ticket-to-ride', nombre: '¡Aventureros al Tren!', categoria: 'estrategia', precio: 44990, descuento: 15, stock: 2, imagen: 'img/ticket-to-ride.webp', descripcion: 'Conecta ciudades con rutas de tren y completa tus billetes de destino antes que el resto.' },
  { id: 'dixit', nombre: 'Dixit', categoria: 'familiares', precio: 32990, descuento: 0, stock: 6, imagen: 'img/dixit.webp', descripcion: 'Usa tu imaginación para describir cartas ilustradas y adivina la carta de los demás.' },
  { id: 'pictionary', nombre: 'Pictionary', categoria: 'familiares', precio: 24990, descuento: 20, stock: 10, imagen: 'img/pictionary.webp', descripcion: 'Dibuja contra el reloj y haz que tu equipo adivine la palabra secreta.' },
  { id: 'monopoly', nombre: 'Monopoly', categoria: 'familiares', precio: 27990, descuento: 0, stock: 4, imagen: 'img/monopoly.webp', descripcion: 'Compra propiedades, construye hoteles y lleva a la quiebra a tus rivales.' },
  { id: 'uno', nombre: 'UNO', categoria: 'cartas', precio: 6990, descuento: 0, stock: 25, imagen: 'img/uno.webp', descripcion: 'El clásico de colores y números: deshazte de todas tus cartas y no olvides gritar ¡UNO!' },
  { id: 'exploding-kittens', nombre: 'Exploding Kittens', categoria: 'cartas', precio: 19990, descuento: 10, stock: 7, imagen: 'img/exploding-kittens.webp', descripcion: 'Ruleta rusa con gatitos: evita robar el gatito explosivo o quedas fuera.' },
  { id: 'dobble', nombre: 'Dobble', categoria: 'cartas', precio: 15990, descuento: 0, stock: 12, imagen: 'img/dobble.webp', descripcion: 'Encuentra el único símbolo en común entre dos cartas antes que nadie.' },
  { id: 'pandemic', nombre: 'Pandemic', categoria: 'cooperativos', precio: 42990, descuento: 10, stock: 3, imagen: 'img/pandemic.webp', descripcion: 'Viaja por el mundo como equipo de especialistas para curar cuatro enfermedades.' },
  { id: 'hanabi', nombre: 'Hanabi', categoria: 'cooperativos', precio: 12990, descuento: 0, stock: 0, imagen: 'img/hanabi.webp', descripcion: 'Arma el espectáculo de fuegos artificiales perfecto viendo las cartas de todos menos las tuyas.' },
  { id: 'isla-prohibida', nombre: 'La Isla Prohibida', categoria: 'cooperativos', precio: 21990, descuento: 15, stock: 9, imagen: 'img/isla-prohibida.webp', descripcion: 'Recupera los cuatro tesoros sagrados antes de que la isla se hunda bajo el mar.' },
];

/**
 * Cuentas de prueba, una por rol. Las contraseñas van en texto plano solo para la demo;
 * cuando exista un backend se deben reemplazar.
 */
export const CUENTAS_DEMO: Usuario[] = [
  { usuario: 'admin', nombre: 'Administradora Dado Loco', correo: 'admin@dadoloco.cl', clave: 'Admin123', rol: 'admin', direccion: '' },
  { usuario: 'cliente', nombre: 'Camila Rojas', correo: 'cliente@dadoloco.cl', clave: 'Cliente123', rol: 'cliente', direccion: 'Av. Siempre Viva 742, Santiago' },
];
