import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import db from '../../../api/db.json';
import { CUENTAS_DEMO, Producto } from '../datos/datos';
import { TiendaService } from './tienda.service';

describe('TiendaService', () => {
  let tienda: TiendaService;
  let http: HttpTestingController;
  const cliente = CUENTAS_DEMO[1];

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

  it('al confirmar la compra guarda el pedido, descuenta el stock y vacía el carrito', () => {
    tienda.agregarAlCarrito('uno', 3);
    const pedido = tienda.confirmarCompra(cliente, 'Av. Siempre Viva 742', 'Transferencia');

    expect(pedido?.numero).toBe(1001);
    expect(pedido?.total).toBe(3 * 6990);
    expect(tienda.buscarProducto('uno')?.stock).toBe(22);
    expect(tienda.carrito.length).toBe(0);
    expect(tienda.pedidos.length).toBe(1);
  });

  it('no crea un pedido si el carrito está vacío', () => {
    expect(tienda.confirmarCompra(cliente, 'Av. Siempre Viva 742', 'Transferencia')).toBeNull();
    expect(tienda.pedidos.length).toBe(0);
  });
});
