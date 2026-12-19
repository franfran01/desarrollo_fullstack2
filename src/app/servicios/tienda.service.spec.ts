import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import db from '../../../api/db.inicial.json';
import { Pedido, Producto, Usuario } from '../datos/datos';
import { TiendaService } from './tienda.service';

describe('TiendaService', () => {
  let tienda: TiendaService;
  let http: HttpTestingController;
  const cliente = db.usuarios[1] as Usuario;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    tienda = TestBed.inject(TiendaService);
    http = TestBed.inject(HttpTestingController);

    // Simula la respuesta de GET api/productos (copia, para que cada prueba parta igual)
    tienda.cargarProductos().subscribe();
    http.expectOne('api/productos').flush(structuredClone(db.productos) as Producto[]);
  });

  afterEach(() => http.verify());

  it('carga el catálogo desde la API', () => {
    expect(tienda.productos.length).toBe(12);
    expect(tienda.buscarProducto('catan')?.nombre).toBe('Catan');
  });

  it('entrega los eventos que lee de la API', () => {
    let recibidos = 0;
    tienda.eventos().subscribe((lista) => (recibidos = lista.length));
    const req = http.expectOne('api/eventos');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, nombre: 'Torneo', fecha: '2026-12-12', hora: '16:00', juego: 'Catan', cupos: 8, valor: 5000 }]);
    expect(recibidos).toBe(1);
  });

  it('agrega un juego con POST y lo suma al catálogo al confirmar', () => {
    const datos = { nombre: 'La Isla Prohibida', categoria: 'familiares', precio: 19990, descuento: 0, stock: 4, descripcion: 'Cooperativo.' };
    tienda.guardarProducto(datos).subscribe();
    const req = http.expectOne('api/productos');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.id).toBe('la-isla-prohibida');
    expect(tienda.productos.length).toBe(12); // aún no responde la API
    req.flush(req.request.body);
    expect(tienda.buscarProducto('la-isla-prohibida')?.imagen).toBe('img/cat-familiares.svg');
  });

  it('modifica un juego con PUT', () => {
    const { id, imagen, ...datos } = tienda.buscarProducto('catan')!;
    tienda.guardarProducto({ ...datos, stock: 99 }, 'catan').subscribe();
    const req = http.expectOne('api/productos/catan');
    expect(req.request.method).toBe('PUT');
    req.flush(req.request.body);
    expect(tienda.buscarProducto('catan')?.stock).toBe(99);
  });

  it('elimina un juego con DELETE y lo saca del carrito', () => {
    tienda.agregarAlCarrito('catan');
    tienda.eliminarProducto('catan').subscribe();
    const req = http.expectOne('api/productos/catan');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
    expect(tienda.buscarProducto('catan')).toBeUndefined();
    expect(tienda.carrito.length).toBe(0);
  });

  it('no cambia el catálogo si la API falla', () => {
    tienda.eliminarProducto('catan').subscribe({ error: () => {} });
    http.expectOne('api/productos/catan').flush('falla', { status: 500, statusText: 'Error' });
    expect(tienda.buscarProducto('catan')).toBeDefined();
  });

  it('calcula el precio con descuento redondeado a la decena', () => {
    const catan = tienda.buscarProducto('catan')!; // $39.990 con 10 % de descuento
    expect(tienda.precioFinal(catan)).toBe(35990);
  });

  it('no deja agregar al carrito más unidades que el stock', () => {
    // ¡Aventureros al Tren! tiene 2 unidades
    expect(tienda.agregarAlCarrito('ticket-to-ride', 5)).toBe(2);
    expect(tienda.agregarAlCarrito('ticket-to-ride')).toBe(0);
    expect(tienda.unidadesEnCarrito()).toBe(2);
    // Hanabi está agotado
    expect(tienda.agregarAlCarrito('hanabi')).toBe(0);
  });

  it('al confirmar la compra guarda el pedido con POST, descuenta el stock con PUT y vacía el carrito', () => {
    tienda.agregarAlCarrito('uno', 3);
    let pedido: Pedido | null = null;
    tienda.confirmarCompra(cliente, 'Av. Siempre Viva 742', 'Transferencia').subscribe((p) => (pedido = p));

    const post = http.expectOne('api/pedidos');
    expect(post.request.method).toBe('POST');
    expect(post.request.body.numero).toBe(1001);
    expect(post.request.body.total).toBe(3 * 6990);
    post.flush(post.request.body);

    // Recién con el pedido guardado se descuenta el stock
    const put = http.expectOne('api/productos/uno');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body.stock).toBe(22);
    expect(tienda.carrito.length).toBe(1); // aún no termina
    put.flush(put.request.body);
    expect(pedido!.numero).toBe(1001);
    expect(tienda.buscarProducto('uno')?.stock).toBe(22);
    expect(tienda.carrito.length).toBe(0);
    expect(tienda.pedidos.length).toBe(1);
  });

  it('no crea un pedido si el carrito está vacío ni si la API falla', () => {
    let pedido: Pedido | null | undefined;
    tienda.confirmarCompra(cliente, 'Av. Siempre Viva 742', 'Transferencia').subscribe((p) => (pedido = p));
    expect(pedido).toBeNull(); // sin llamar a la API

    tienda.agregarAlCarrito('uno', 1);
    tienda.confirmarCompra(cliente, 'Av. Siempre Viva 742', 'Transferencia').subscribe({ error: () => {} });
    http.expectOne('api/pedidos').flush('falla', { status: 500, statusText: 'Error' });
    expect(tienda.pedidos.length).toBe(0);
    expect(tienda.buscarProducto('uno')?.stock).toBe(25);
    expect(tienda.carrito.length).toBe(1);
  });

  it('lee los pedidos guardados y numera el siguiente a continuación', () => {
    tienda.cargarPedidos().subscribe();
    http.expectOne('api/pedidos').flush([{ id: 1005, numero: 1005, usuario: 'cliente', fecha: '2026-12-01T12:00:00.000Z', direccion: 'Casa', pago: 'Transferencia', items: [], total: 0 }]);
    tienda.agregarAlCarrito('uno', 1);
    tienda.confirmarCompra(cliente, 'Casa', 'Transferencia').subscribe();
    const post = http.expectOne('api/pedidos');
    expect(post.request.body.numero).toBe(1006);
    post.flush(post.request.body);
    http.expectOne('api/productos/uno').flush({ ...tienda.buscarProducto('uno')!, stock: 24 });
    expect(tienda.pedidos.length).toBe(2);
  });
});
