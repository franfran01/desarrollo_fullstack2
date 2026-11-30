import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Producto as DatosProducto } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description
 * Detalle de un juego. Un solo HTML sirve para todos: el id llega como parámetro
 * de ruta y con él se buscan los datos. La cantidad se valida entre 1 y el stock.
 *
 * @usageNotes
 * ```html
 * <a [routerLink]="['/producto', 'catan']">Ver Catan</a>
 * ```
 */
@Component({
  selector: 'app-producto',
  imports: [NgIf, ReactiveFormsModule, RouterLink, PesoPipe],
  templateUrl: './producto.html',
})
export class Producto {
  /** Tienda: busca el juego y maneja el carrito. */
  tienda = inject(TiendaService);
  /** Sesión: decide si se muestra el botón de compra. */
  sesion = inject(SesionService);
  /** Ruta actual, de donde se lee `:id`. */
  private ruta = inject(ActivatedRoute);
  /** Servicio para cambiar el título de la pestaña. */
  private titulo = inject(Title);

  /** Juego que se muestra, o `undefined` si el id no existe. */
  producto?: DatosProducto;
  /** Formulario reactivo con la cantidad a agregar. */
  formulario = new FormGroup({ cantidad: new FormControl(1, { nonNullable: true }) });

  /**
   * @description Acceso directo al control de cantidad.
   * @returns El `FormControl` de la cantidad.
   */
  get cantidad() {
    return this.formulario.controls.cantidad;
  }

  /** Mensaje después de agregar al carrito. */
  mensaje = '';
  /** Color del mensaje (`success`, `warning` o `danger`). */
  tipoMensaje = 'success';

  /** @description Escucha el `:id` de la ruta y ajusta el máximo de la cantidad al stock del juego. */
  constructor() {
    this.ruta.paramMap.subscribe((parametros) => {
      this.producto = this.tienda.buscarProducto(parametros.get('id') ?? '');
      // El máximo depende del stock del juego que se está viendo
      this.cantidad.setValidators([Validators.required, Validators.min(1), Validators.max(this.producto?.stock ?? 1)]);
      this.cantidad.reset(1);
      this.mensaje = '';
      this.titulo.setTitle(`${this.producto?.nombre ?? 'Juego no encontrado'} | Dado Loco`);
    });
  }

  /**
   * @description Nombre de la categoría del juego.
   * @returns Nombre, o vacío si no hay juego.
   */
  get nombreCategoria(): string {
    return this.producto ? this.tienda.buscarCategoria(this.producto.categoria)?.nombre ?? '' : '';
  }

  /** @description Valida la cantidad y agrega el juego al carrito. */
  agregar(): void {
    if (!this.producto) return;
    if (this.cantidad.invalid) {
      this.mensaje = `Elige una cantidad entre 1 y ${this.producto.stock}.`;
      this.tipoMensaje = 'danger';
      return;
    }
    const agregados = this.tienda.agregarAlCarrito(this.producto.id, this.cantidad.value);
    if (agregados) {
      this.mensaje = `Agregaste ${agregados} unidad(es) de ${this.producto.nombre} al carrito.`;
      this.tipoMensaje = 'success';
    } else {
      this.mensaje = 'Ya tienes en el carrito todo el stock disponible de este juego.';
      this.tipoMensaje = 'warning';
    }
  }
}
