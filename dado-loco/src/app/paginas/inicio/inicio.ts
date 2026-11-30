import { Component, inject } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CATEGORIAS } from '../../datos/datos';
import { FichaProducto } from '../../componentes/ficha-producto/ficha-producto';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description Portada de la tienda: abanico de juegos, categorías, destacados e información del local.
 */
@Component({
  selector: 'app-inicio',
  imports: [NgFor, RouterLink, FichaProducto],
  templateUrl: './inicio.html',
})
export class Inicio {
  /** Tienda: catálogo. */
  tienda = inject(TiendaService);
  /** Sesión: decide si se muestran los botones de compra. */
  sesion = inject(SesionService);
  /** Categorías que se muestran en la portada. */
  categorias = CATEGORIAS;

  /**
   * @description Siete juegos para el abanico de la portada.
   * @returns Los primeros 7 juegos del catálogo.
   */
  get abanico() {
    return this.tienda.productos.slice(0, 7);
  }

  /**
   * @description Cuatro juegos destacados: con stock y de mayor descuento primero.
   * @returns Lista de 4 juegos.
   */
  get destacados() {
    const disponibles = this.tienda.productos.filter((p) => p.stock > 0);
    return [...disponibles].sort((a, b) => b.descuento - a.descuento).slice(0, 4);
  }

  /**
   * @description Cuenta los juegos de una categoría.
   * @param categoria Id de la categoría.
   * @returns Número de juegos.
   */
  cantidadEn(categoria: string): number {
    return this.tienda.productos.filter((p) => p.categoria === categoria).length;
  }
}
