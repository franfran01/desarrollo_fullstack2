/**
 * Tipos y datos fijos de la tienda Dado Loco. Desde la semana 7 los productos y los
 * eventos viven en `api/db.json`, que sirve `server.js` como API REST; {@link TiendaService} los consume con HttpClient.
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

/**
 * Evento de la tienda (torneo, noche de juegos o taller). Se carga desde la API (`GET api/eventos`).
 */
export interface Evento {
  /** Identificador único del evento. */
  id: number;
  /** Nombre del evento. */
  nombre: string;
  /** Fecha en formato `AAAA-MM-DD`. */
  fecha: string;
  /** Hora de inicio, por ejemplo `19:00`. */
  hora: string;
  /** Juego principal del evento. */
  juego: string;
  /** Cupos disponibles. Con 0 el evento aparece como lleno. */
  cupos: number;
  /** Valor de la inscripción en pesos; 0 si es gratis. */
  valor: number;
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
 * Cuentas de prueba, una por rol. Las contraseñas van en texto plano solo para la demo;
 * cuando exista un backend se deben reemplazar.
 */
export const CUENTAS_DEMO: Usuario[] = [
  { usuario: 'admin', nombre: 'Administradora Dado Loco', correo: 'admin@dadoloco.cl', clave: 'Admin123', rol: 'admin', direccion: '' },
  { usuario: 'cliente', nombre: 'Camila Rojas', correo: 'cliente@dadoloco.cl', clave: 'Cliente123', rol: 'cliente', direccion: 'Av. Siempre Viva 742, Santiago' },
];
