import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NavigationExtras, Router, RouterLink } from '@angular/router';
import { MEDIOS_PAGO } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';
import { SesionService } from '../../servicios/sesion.service';
import { LineaCarrito, TiendaService } from '../../servicios/tienda.service';
import { mensajeError, obligatorio } from '../../servicios/validadores';

/**
 * @description
 * Carrito de compras: lista los juegos agregados, permite cambiar cantidades o quitarlos
 * y, con sesión iniciada, confirmar la compra simulada (sin pago real) con dirección y medio de pago.
 * El pedido se envía a {@link CompraExitosa} con `NavigationExtras`.
 */
@Component({
  selector: 'app-carrito',
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink, PesoPipe],
  templateUrl: './carrito.html',
})
export class Carrito {
  /** Tienda: carrito y compra. */
  tienda = inject(TiendaService);
  /** Sesión: para saber si puede confirmar y su dirección. */
  sesion = inject(SesionService);
  /** Router para ir a la página de compra exitosa. */
  private router = inject(Router);

  /** Opciones del select de pago. */
  mediosPago = MEDIOS_PAGO;
  /** Líneas que se muestran en la tabla. */
  lineas: LineaCarrito[] = [];
  /** Total a pagar. */
  total = 0;
  /** Mensaje si la API no pudo registrar la compra. */
  errorApi = '';
  /** `true` mientras se espera la respuesta de la API (desactiva el botón para no comprar dos veces). */
  enviando = false;

  /** Formulario reactivo de despacho y pago; la dirección parte con la del perfil. */
  formulario = inject(FormBuilder).nonNullable.group({
    direccion: [this.sesion.usuarioActual?.direccion ?? '', obligatorio],
    pago: ['', obligatorio],
  });

  /**
   * @description Mensaje de error de un campo, solo si el usuario ya pasó por él.
   * @param campo Nombre del campo.
   * @returns Texto del error, o vacío.
   */
  error(campo: string): string {
    const control = this.formulario.get(campo);
    return control?.touched ? mensajeError(control) : '';
  }

  /** @description Carga el carrito al abrir la página. */
  constructor() {
    this.refrescar();
  }

  /** @description Vuelve a calcular las líneas y el total. */
  refrescar(): void {
    this.lineas = this.tienda.detalleCarrito();
    this.total = this.tienda.totalDetalle(this.lineas);
  }

  /**
   * @description `trackBy` del `*ngFor`: Angular reutiliza la fila del mismo juego en vez de volver a dibujarla.
   * @param _indice Posición de la fila (no se usa).
   * @param linea Línea del carrito.
   * @returns Id del juego.
   */
  porId(_indice: number, linea: LineaCarrito): string {
    return linea.producto.id;
  }

  /**
   * @description Evento `(change)` del input de cantidad.
   * @param linea Línea que se modifica.
   * @param evento Evento del input.
   */
  cambiarCantidad(linea: LineaCarrito, evento: Event): void {
    const input = evento.target as HTMLInputElement;
    this.tienda.cambiarCantidad(linea.producto.id, Number(input.value));
    this.refrescar();
  }

  /**
   * @description Quita un juego del carrito.
   * @param linea Línea que se quita.
   */
  quitar(linea: LineaCarrito): void {
    this.tienda.quitarDelCarrito(linea.producto.id);
    this.refrescar();
  }

  /** @description Valida el formulario, registra la compra simulada en la API y navega a la confirmación. */
  confirmar(): void {
    const usuario = this.sesion.usuarioActual;
    if (!usuario) return;
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { direccion, pago } = this.formulario.getRawValue();
    this.errorApi = '';
    this.enviando = true;
    this.tienda.confirmarCompra(usuario, direccion.trim(), pago).subscribe({
      next: (pedido) => {
        this.enviando = false;
        if (!pedido) return this.refrescar();
        // El pedido viaja a la página de confirmación con NavigationExtras (state)
        const extras: NavigationExtras = { state: { pedido } };
        this.router.navigate(['/compra-exitosa'], extras);
      },
      error: () => {
        this.enviando = false;
        this.errorApi = 'No se pudo registrar la compra en el servidor. Intenta de nuevo.';
      },
    });
  }
}
