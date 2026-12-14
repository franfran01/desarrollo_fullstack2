import { Component, Input, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Producto } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description
 * Tarjeta de un juego, reutilizada en la portada, el catálogo y las categorías.
 * Es el ejemplo de **paso de datos entre componentes**: el componente padre le entrega
 * el juego y si se puede comprar mediante `@Input`.
 *
 * @usageNotes
 * ```html
 * <app-ficha-producto *ngFor="let p of productos" [producto]="p" [puedeComprar]="sesion.puedeComprar" />
 * ```
 */
@Component({
  selector: 'app-ficha-producto',
  imports: [NgIf, RouterLink, PesoPipe],
  templateUrl: './ficha-producto.html',
  host: { class: 'col' },
})
export class FichaProducto {
  /** Juego que muestra la tarjeta. Lo entrega el componente padre. */
  @Input({ required: true }) producto!: Producto;
  /** Si es `false` (administrador) no se muestra el botón de compra. */
  @Input() puedeComprar = true;

  /** Tienda: precio final y carrito. */
  tienda = inject(TiendaService);
  /** Texto del botón; cambia por un momento al agregar. */
  textoBoton = 'Agregar al carrito';
  /** `true` mientras el botón muestra el aviso de agregado. */
  avisando = false;

  /**
   * @description Nombre de la categoría del juego.
   * @returns Por ejemplo, "Estrategia".
   */
  get categoria(): string {
    return this.tienda.buscarCategoria(this.producto.categoria)?.nombre ?? '';
  }

  /** @description Agrega una unidad al carrito y lo avisa en el mismo botón durante 1,2 segundos. */
  agregar(): void {
    const agregados = this.tienda.agregarAlCarrito(this.producto.id);
    this.textoBoton = agregados ? '¡Agregado! ✔' : 'Sin más stock';
    this.avisando = true;
    setTimeout(() => {
      this.textoBoton = 'Agregar al carrito';
      this.avisando = false;
    }, 1200);
  }
}
