import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import productosJson from '../../../public/datos/productos.json';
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

    // Simula la respuesta de productos.json (copia, para que cada prueba parta igual)
    tienda.cargarProductos().subscribe();
    http.expectOne('datos/productos.json').flush(structuredClone(productosJson) as Producto[]);
  });

  afterEach(() => http.verify());

  it('carga el catálogo desde productos.json', () => {
    expect(tienda.productos.length).toBe(12);
    expect(tienda.buscarProducto('catan')?.nombre).toBe('Catan');
  });

  it('entrega los eventos que lee de eventos.json', () => {
    let recibidos = 0;
    tienda.eventos().subscribe((lista) => (recibidos = lista.length));
    const req = http.expectOne('datos/eventos.json');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, nombre: 'Torneo', fecha: '2026-12-12', hora: '16:00', juego: 'Catan', cupos: 8, valor: 5000 }]);
    expect(recibidos).toBe(1);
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
