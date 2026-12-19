import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { CATEGORIAS, Evento, ItemCarrito, Pedido, Producto, Usuario } from '../datos/datos';

/**
 * @description Línea del carrito ya unida con los datos del juego, lista para mostrarse.
 */
export interface LineaCarrito {
  /** Juego con sus datos actuales (precio, stock, imagen). */
  producto: Producto;
  /** Unidades, ya ajustadas al stock disponible. */
  cantidad: number;
}

/**
 * @description
 * Productos, carrito y pedidos de la tienda. El catálogo, los eventos y los pedidos vienen de la API REST
 * de `server.js` (archivo `api/db.json`): se leen con GET, el administrador agrega (POST),
 * modifica (PUT) y elimina (DELETE) juegos, y cada compra guarda el pedido (POST) y descuenta
 * el stock de los juegos (PUT). Solo el carrito vive en memoria.
 *
 * @usageNotes
 * ```ts
 * tienda = inject(TiendaService);
 *
 * this.tienda.eventos().subscribe((lista) => (this.eventos = lista));
 *
 * this.tienda.agregarAlCarrito('catan', 2);   // devuelve las unidades agregadas
 * const lineas = this.tienda.detalleCarrito();
 * const total = this.tienda.totalDetalle(lineas);
 * this.tienda.confirmarCompra(usuario, direccion, pago).subscribe((pedido) => ...);
 * ```
 */
@Injectable({ providedIn: 'root' })
export class TiendaService {
  /** Ruta base de la API REST (en desarrollo, `proxy.conf.json` la envía a `node server.js`). */
  static readonly API = 'api';

  /** Cliente HTTP con el que se consume la API REST. */
  private http = inject(HttpClient);

  /** Catálogo actual: lo que trajo {@link cargarProductos}, con los cambios del administrador. */
  productos: Producto[] = [];

  /** Juegos y cantidades que el visitante o cliente agregó al carrito. */
  carrito: ItemCarrito[] = [];

  /** Compras confirmadas de todos los clientes: lo que trajo {@link cargarPedidos} más las nuevas. */
  pedidos: Pedido[] = [];

  /* ---------- Datos desde la API REST ---------- */

  /**
   * @description GET `api/productos`: lee el catálogo y lo guarda en {@link productos}.
   * @returns Observable con la lista de juegos.
   */
  cargarProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${TiendaService.API}/productos`).pipe(tap((lista) => (this.productos = lista)));
  }

  /**
   * @description GET `api/pedidos`: lee las compras ya hechas y las guarda en {@link pedidos}.
   * @returns Observable con la lista de pedidos.
   */
  cargarPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${TiendaService.API}/pedidos`).pipe(tap((lista) => (this.pedidos = lista)));
  }

  /**
   * @description GET `api/eventos`: lee los próximos eventos de la tienda.
   * @returns Observable con la lista de eventos.
   */
  eventos(): Observable<Evento[]> {
    return this.http.get<Evento[]>(`${TiendaService.API}/eventos`);
  }

  /* ---------- Productos ---------- */

  /**
   * @description Busca un juego por su id.
   * @param id Id del juego, por ejemplo `catan`.
   * @returns El juego, o `undefined` si no existe.
   */
  buscarProducto(id: string): Producto | undefined {
    return this.productos.find((p) => p.id === id);
  }

  /**
   * @description Busca una categoría por su id.
   * @param id Id de la categoría, por ejemplo `cartas`.
   * @returns La categoría, o `undefined` si no existe.
   */
  buscarCategoria(id: string) {
    return CATEGORIAS.find((c) => c.id === id);
  }

  /**
   * @description Precio con descuento, redondeado a la decena como los precios de oferta de la semana 2.
   * @param p Juego del que se calcula el precio.
   * @returns Precio final en pesos.
   */
  precioFinal(p: Producto): number {
    return Math.round((p.precio * (100 - p.descuento)) / 1000) * 10;
  }

  /**
   * @description Crea un id legible a partir del nombre, sin repetir uno existente.
   * Por ejemplo, "La Isla Prohibida" pasa a `la-isla-prohibida`.
   * @param nombre Nombre del juego.
   * @returns Id único para la URL.
   */
  private crearId(nombre: string): string {
    const base = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'juego';
    let id = base;
    for (let n = 2; this.buscarProducto(id); n++) id = `${base}-${n}`;
    return id;
  }

  /**
   * @description Agrega un juego nuevo con POST (con la imagen de su categoría) o modifica uno existente con PUT.
   * El catálogo en memoria se actualiza cuando la API confirma.
   * @param datos Datos del formulario de administración.
   * @param id Id del juego que se edita; sin id se agrega uno nuevo.
   * @returns Observable con el juego tal como quedó guardado.
   */
  guardarProducto(datos: Omit<Producto, 'id' | 'imagen'>, id?: string): Observable<Producto> {
    const existente = id ? this.buscarProducto(id) : undefined;
    if (existente) {
      return this.http.put<Producto>(`${TiendaService.API}/productos/${existente.id}`, { ...existente, ...datos })
        .pipe(tap((guardado) => Object.assign(existente, guardado)));
    }
    const nuevo: Producto = { id: this.crearId(datos.nombre), imagen: `img/cat-${datos.categoria}.svg`, ...datos };
    return this.http.post<Producto>(`${TiendaService.API}/productos`, nuevo)
      .pipe(tap((guardado) => this.productos.push(guardado)));
  }

  /**
   * @description DELETE: quita un juego del catálogo y también del carrito, cuando la API confirma.
   * @param id Id del juego.
   * @returns Observable que completa al eliminarse.
   */
  eliminarProducto(id: string): Observable<unknown> {
    return this.http.delete(`${TiendaService.API}/productos/${id}`).pipe(tap(() => {
      this.productos = this.productos.filter((p) => p.id !== id);
      this.quitarDelCarrito(id);
    }));
  }

  /* ---------- Carrito ---------- */

  /**
   * @description Agrega unidades de un juego al carrito, sin pasar el stock disponible.
   * @param id Id del juego.
   * @param cantidad Unidades que se quieren agregar (1 por defecto).
   * @returns Cuántas unidades se agregaron de verdad (0 si ya no queda stock).
   */
  agregarAlCarrito(id: string, cantidad = 1): number {
    const producto = this.buscarProducto(id);
    if (!producto) return 0;
    const item = this.carrito.find((i) => i.id === id);
    const antes = item?.cantidad ?? 0;
    const despues = Math.min(antes + cantidad, producto.stock);
    if (despues <= antes) return 0;
    if (item) item.cantidad = despues;
    else this.carrito.push({ id, cantidad: despues });
    return despues - antes;
  }

  /**
   * @description Cambia la cantidad de una línea del carrito, entre 1 y el stock del juego.
   * @param id Id del juego.
   * @param cantidad Cantidad nueva escrita por el usuario.
   */
  cambiarCantidad(id: string, cantidad: number): void {
    const item = this.carrito.find((i) => i.id === id);
    const stock = this.buscarProducto(id)?.stock ?? 0;
    if (item) item.cantidad = Math.max(1, Math.min(Math.floor(cantidad) || 1, stock));
  }

  /**
   * @description Quita un juego del carrito.
   * @param id Id del juego.
   */
  quitarDelCarrito(id: string): void {
    this.carrito = this.carrito.filter((i) => i.id !== id);
  }

  /**
   * @description Une el carrito con los datos de cada juego. Ignora los eliminados o agotados y ajusta la cantidad al stock.
   * @returns Las líneas del carrito listas para mostrarse.
   */
  detalleCarrito(): LineaCarrito[] {
    const lineas: LineaCarrito[] = [];
    for (const item of this.carrito) {
      const producto = this.buscarProducto(item.id);
      if (producto && producto.stock > 0) lineas.push({ producto, cantidad: Math.min(item.cantidad, producto.stock) });
    }
    return lineas;
  }

  /**
   * @description Suma el precio final de todas las líneas.
   * @param lineas Líneas obtenidas con `detalleCarrito()`.
   * @returns Total en pesos.
   */
  totalDetalle(lineas: LineaCarrito[]): number {
    return lineas.reduce((suma, l) => suma + this.precioFinal(l.producto) * l.cantidad, 0);
  }

  /**
   * @description Cuenta las unidades del carrito; es el número que aparece en el ícono del menú.
   * @returns Total de unidades.
   */
  unidadesEnCarrito(): number {
    return this.carrito.reduce((suma, i) => suma + i.cantidad, 0);
  }

  /* ---------- Pedidos ---------- */

  /**
   * @description Compra simulada (no cobra nada): primero guarda el pedido con POST `api/pedidos` y, cuando la API
   * lo confirma, descuenta el stock de cada juego con PUT `api/productos/:id`. Al terminar suma el pedido al historial,
   * actualiza el stock en pantalla y vacía el carrito. Si el pedido no se pudo guardar, el stock no se toca.
   * @param usuario Cliente que compra.
   * @param direccion Dirección de despacho.
   * @param pago Medio de pago elegido.
   * @returns Observable con el pedido creado, o con `null` si el carrito estaba vacío (no llama a la API).
   */
  confirmarCompra(usuario: Usuario, direccion: string, pago: string): Observable<Pedido | null> {
    const lineas = this.detalleCarrito();
    if (!lineas.length) return of(null);

    const numero = Math.max(1000, ...this.pedidos.map((p) => p.numero)) + 1;
    const pedido: Pedido = {
      id: numero,
      numero,
      usuario: usuario.usuario,
      fecha: new Date().toISOString(),
      direccion,
      pago,
      items: lineas.map((l) => ({ nombre: l.producto.nombre, precio: this.precioFinal(l.producto), cantidad: l.cantidad })),
      total: this.totalDetalle(lineas),
    };
    const descontarStock = () => forkJoin(lineas.map((l) =>
      this.http.put<Producto>(`${TiendaService.API}/productos/${l.producto.id}`, { ...l.producto, stock: l.producto.stock - l.cantidad })));

    return this.http.post<Pedido>(`${TiendaService.API}/pedidos`, pedido).pipe(
      switchMap((guardado) => descontarStock().pipe(map((productos) => ({ guardado, productos })))),
      tap(({ guardado, productos }) => {
        productos.forEach((p, n) => (lineas[n].producto.stock = p.stock));
        this.pedidos.push(guardado);
        this.carrito = [];
      }),
      map(({ guardado }) => guardado),
    );
  }
}
