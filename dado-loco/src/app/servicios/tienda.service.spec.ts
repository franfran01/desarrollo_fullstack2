import { TestBed } from '@angular/core/testing';
import { CUENTAS_DEMO } from '../datos/datos';
import { TiendaService } from './tienda.service';

describe('TiendaService', () => {
  let tienda: TiendaService;
  const cliente = CUENTAS_DEMO[1];

  beforeEach(() => {
    TestBed.configureTestingModule({});
    tienda = TestBed.inject(TiendaService);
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
