import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CATEGORIAS, Categoria as DatosCategoria, Producto } from '../../datos/datos';
import { FichaProducto } from '../../componentes/ficha-producto/ficha-producto';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description
 * Una sola página para las 4 categorías (antes eran estrategia.html, familiares.html,
 * cartas.html y cooperativos.html). La categoría llega como parámetro de ruta.
 *
 * @usageNotes
 * ```html
 * <a [routerLink]="['/categoria', 'cartas']">Cartas</a>
 * ```
 */
@Component({
  selector: 'app-categoria',
  imports: [NgFor, NgIf, RouterLink, FichaProducto],
  templateUrl: './categoria.html',
})
export class Categoria {
  /** Tienda: catálogo. */
  tienda = inject(TiendaService);
  /** Sesión: decide si se muestran los botones de compra. */
  sesion = inject(SesionService);
  /** Ruta actual, de donde se lee `:nombre`. */
  private ruta = inject(ActivatedRoute);
  /** Servicio para cambiar el título de la pestaña. */
  private titulo = inject(Title);

  /** Categoría que se muestra, o `undefined` si el nombre de la URL no existe. */
  categoria?: DatosCategoria;
  /** Categoría anterior, para el botón de abajo. */
  anterior!: DatosCategoria;
  /** Categoría siguiente, para el botón de abajo. */
  siguiente!: DatosCategoria;

  /**
   * @description Escucha el parámetro de la ruta, porque al pasar de una categoría a otra Angular reutiliza este componente.
   */
  constructor() {
    this.ruta.paramMap.subscribe((parametros) => {
      const nombre = parametros.get('nombre') ?? '';
      const i = CATEGORIAS.findIndex((c) => c.id === nombre);
      this.categoria = CATEGORIAS[i];
      // Los botones de abajo dan la vuelta: después de la última viene la primera
      this.anterior = CATEGORIAS[(i - 1 + CATEGORIAS.length) % CATEGORIAS.length];
      this.siguiente = CATEGORIAS[(i + 1) % CATEGORIAS.length];
      this.titulo.setTitle(`${this.categoria?.nombre ?? 'Categoría no encontrada'} | Dado Loco`);
    });
  }

  /**
   * @description Juegos de la categoría actual.
   * @returns Lista de juegos.
   */
  get productos(): Producto[] {
    return this.tienda.productos.filter((p) => p.categoria === this.categoria?.id);
  }
}
