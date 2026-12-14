import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CATEGORIAS } from '../../datos/datos';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description
 * Menú de navegación común a todas las páginas (se integra una sola vez en `app.html`).
 * Las opciones cambian según la sesión y el rol: el visitante ve "Únete al club",
 * el cliente ve su perfil y compras, y el administrador ve el panel de administración.
 * Incluye el menú desplegable de categorías y el contador del carrito.
 *
 * @usageNotes
 * ```html
 * <app-encabezado />
 * ```
 */
@Component({
  selector: 'app-encabezado',
  imports: [NgIf, NgFor, RouterLink, RouterLinkActive],
  templateUrl: './encabezado.html',
})
export class Encabezado {
  /** Sesión actual: decide qué opciones del menú se muestran. */
  sesion = inject(SesionService);
  /** Tienda: entrega las unidades del carrito para el contador. */
  tienda = inject(TiendaService);
  /** Router para volver a la portada al cerrar sesión. */
  private router = inject(Router);

  /** Categorías del menú desplegable (se recorren con `*ngFor`). */
  categorias = CATEGORIAS;

  /** @description En celular, cierra el menú desplegado cada vez que se cambia de página. */
  constructor() {
    this.router.events.subscribe((evento) => {
      if (evento instanceof NavigationEnd) document.getElementById('menu-principal')?.classList.remove('show');
    });
  }

  /** @description Cierra la sesión y vuelve a la portada. */
  cerrarSesion(): void {
    this.sesion.cerrarSesion();
    this.router.navigate(['/']);
  }
}
