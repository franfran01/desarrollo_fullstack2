import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Pedido } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';

/**
 * @description
 * Página que simula el pago exitoso. Recibe el pedido que envía el {@link Carrito}
 * con `NavigationExtras` y muestra su detalle.
 *
 * @usageNotes
 * ```ts
 * this.router.navigate(['/compra-exitosa'], { state: { pedido } });
 * ```
 */
@Component({
  selector: 'app-compra-exitosa',
  imports: [NgFor, NgIf, RouterLink, PesoPipe],
  templateUrl: './compra-exitosa.html',
})
export class CompraExitosa {
  /** Pedido recibido; si se abre la página directamente, queda `undefined`. */
  pedido?: Pedido = inject(Router).getCurrentNavigation()?.extras.state?.['pedido'];
}
