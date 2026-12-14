import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CATEGORIAS, Producto } from '../../datos/datos';
import { RouterLink } from '@angular/router';
import { FichaProducto } from '../../componentes/ficha-producto/ficha-producto';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';

/** Formas de ordenar el catálogo. */
export type Orden = 'destacados' | 'menor' | 'mayor' | 'nombre';

/**
 * @description
 * Catálogo con todos los juegos. Tiene un buscador y un filtro por categoría
 * (formulario reactivo) y un selector de orden enlazado con `[(ngModel)]`.
 * Cada juego se muestra con {@link FichaProducto}.
 */
@Component({
  selector: 'app-catalogo',
  imports: [NgFor, NgIf, FormsModule, ReactiveFormsModule, RouterLink, FichaProducto],
  templateUrl: './catalogo.html',
})
export class Catalogo {
  /** Tienda: catálogo y precio final. */
  tienda = inject(TiendaService);
  /** Sesión: decide si se muestran los botones de compra. */
  sesion = inject(SesionService);
  /** Categorías para los filtros (se recorren con `*ngFor`). */
  categorias = CATEGORIAS;

  /** Orden elegido en el select; se enlaza en ambos sentidos con `[(ngModel)]`. */
  orden: Orden = 'destacados';

  /** Opciones del select de orden. */
  opcionesOrden: { valor: Orden; texto: string }[] = [
    { valor: 'destacados', texto: 'Destacados' },
    { valor: 'menor', texto: 'Precio: menor a mayor' },
    { valor: 'mayor', texto: 'Precio: mayor a menor' },
    { valor: 'nombre', texto: 'Nombre (A-Z)' },
  ];

  /** Buscador y filtro como formulario reactivo: la lista se recalcula con cada cambio. */
  filtros = new FormGroup({
    texto: new FormControl('', { nonNullable: true }),
    categoria: new FormControl('', { nonNullable: true }),
  });

  /**
   * @description Juegos que cumplen el buscador y el filtro, en el orden elegido.
   * "Destacados" deja primero los juegos con stock y, entre ellos, los de mayor descuento.
   * @returns Lista filtrada y ordenada.
   */
  get productosFiltrados(): Producto[] {
    const { texto, categoria } = this.filtros.getRawValue();
    const buscado = texto.trim().toLowerCase();
    const lista = this.tienda.productos.filter(
      (p) => (!categoria || p.categoria === categoria) && p.nombre.toLowerCase().includes(buscado)
    );
    const precio = (p: Producto) => this.tienda.precioFinal(p);
    switch (this.orden) {
      case 'menor': return lista.sort((a, b) => precio(a) - precio(b));
      case 'mayor': return lista.sort((a, b) => precio(b) - precio(a));
      case 'nombre': return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      default: return lista.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || b.descuento - a.descuento);
    }
  }

  /** @description Borra el buscador y el filtro, y vuelve al orden "Destacados". */
  limpiar(): void {
    this.filtros.reset();
    this.orden = 'destacados';
  }
}
