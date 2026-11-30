import { Component, inject } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Pedido } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description
 * Historial de compras. El mismo HTML sirve para los dos roles: el cliente ve sus compras
 * y el administrador ve todas las ventas. La ruta está protegida con {@link sesionGuard}.
 */
@Component({
  selector: 'app-historial',
  imports: [NgFor, NgIf, DatePipe, RouterLink, PesoPipe],
  templateUrl: './historial.html',
})
export class Historial {
  /** Sesión: rol y usuario conectado. */
  sesion = inject(SesionService);
  /** Tienda: lista de pedidos. */
  private tienda = inject(TiendaService);

  /** Pedidos visibles para el usuario, del más nuevo al más antiguo. */
  pedidos: Pedido[] = this.tienda.pedidos
    .filter((p) => this.sesion.esAdmin || p.usuario === this.sesion.usuarioActual?.usuario)
    .reverse(); // los más nuevos primero

  /** Suma de los pedidos visibles. */
  total = this.pedidos.reduce((suma, p) => suma + p.total, 0);
}
