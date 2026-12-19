import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CATEGORIAS, Producto, Usuario } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';
import { SesionService } from '../../servicios/sesion.service';
import { TiendaService } from '../../servicios/tienda.service';
import { mensajeError, obligatorio } from '../../servicios/validadores';

/** Valores del formulario de producto cuando se limpia. */
const FORMULARIO_VACIO = { nombre: '', categoria: '', precio: 0, descuento: 0, stock: 0, descripcion: '' };

/**
 * @description
 * Panel del administrador: resumen de la tienda, mantenedor de productos e inventario
 * (agregar, modificar y eliminar) y mantenedor de usuarios (cambiar rol y eliminar).
 * La ruta `/admin` está protegida con {@link adminGuard}.
 *
 * @usageNotes
 * Ingresar con la cuenta `admin` / `Admin123` y abrir `/admin`.
 */
@Component({
  selector: 'app-admin',
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink, PesoPipe],
  templateUrl: './admin.html',
})
export class Admin {
  /** Tienda: productos y pedidos. */
  tienda = inject(TiendaService);
  /** Sesión: lista de usuarios y usuario conectado. */
  sesion = inject(SesionService);
  /** Categorías para el select del formulario. */
  categorias = CATEGORIAS;

  /** Id del juego que se está editando; vacío significa que se agrega uno nuevo. */
  idEditando = '';
  /** Formulario reactivo de producto con sus validaciones. */
  formulario = inject(FormBuilder).nonNullable.group({
    nombre: ['', obligatorio],
    categoria: ['', obligatorio],
    precio: [0, [Validators.required, Validators.min(0)]],
    descuento: [0, [Validators.required, Validators.min(0), Validators.max(90)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    descripcion: ['', obligatorio],
  });
  /** Mensaje de confirmación después de guardar. */
  mensaje = '';
  /** Mensaje si la API rechazó o no respondió. */
  errorApi = '';
  /** Mensaje si la API no pudo cambiar el rol o eliminar una cuenta. */
  errorUsuarios = '';
  /** `true` mientras se espera la respuesta de la API (desactiva el botón). */
  guardando = false;

  /**
   * @description Mensaje de error de un campo, solo si el usuario ya pasó por él.
   * @param campo Nombre del campo del formulario.
   * @returns Texto del error, o vacío.
   */
  error(campo: string): string {
    const control = this.formulario.get(campo);
    return control?.touched ? mensajeError(control) : '';
  }

  /* ---------- Resumen ---------- */

  /**
   * @description Cantidad de juegos sin stock.
   * @returns Número de juegos agotados.
   */
  get agotados(): number {
    return this.tienda.productos.filter((p) => p.stock === 0).length;
  }

  /**
   * @description Suma de todas las ventas.
   * @returns Total vendido en pesos.
   */
  get totalVendido(): number {
    return this.tienda.pedidos.reduce((suma, p) => suma + p.total, 0);
  }

  /**
   * @description Nombre visible de una categoría.
   * @param id Id de la categoría.
   * @returns Nombre, o el mismo id si no existe.
   */
  nombreCategoria(id: string): string {
    return this.tienda.buscarCategoria(id)?.nombre ?? id;
  }

  /**
   * @description Color de la etiqueta de stock: rojo agotado, amarillo 3 o menos, verde el resto.
   * @param stock Unidades disponibles.
   * @returns Clase de Bootstrap.
   */
  claseStock(stock: number): string {
    return stock === 0 ? 'text-bg-danger' : stock <= 3 ? 'text-bg-warning' : 'text-bg-success';
  }

  /* ---------- Productos ---------- */

  /**
   * @description Carga un juego en el formulario para modificarlo.
   * @param p Juego que se edita.
   */
  editar(p: Producto): void {
    this.idEditando = p.id;
    const { id, imagen, ...datos } = p;
    this.formulario.reset(datos);
    this.mensaje = '';
    document.getElementById('form-producto')?.scrollIntoView({ behavior: 'smooth' });
  }

  /** @description Vacía el formulario y vuelve al modo "agregar". */
  limpiar(): void {
    this.idEditando = '';
    this.formulario.reset(FORMULARIO_VACIO);
  }

  /** @description Valida el formulario y agrega o modifica el juego. */
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensaje = '';
      return;
    }
    const valores = this.formulario.getRawValue();
    const datos = {
      ...valores,
      nombre: valores.nombre.trim(),
      descripcion: valores.descripcion.trim(),
      precio: Number(valores.precio),
      descuento: Number(valores.descuento),
      stock: Number(valores.stock),
    };
    const editando = Boolean(this.idEditando);
    this.guardando = true;
    this.errorApi = '';
    this.tienda.guardarProducto(datos, this.idEditando || undefined).subscribe({
      next: () => {
        this.guardando = false;
        this.limpiar();
        this.mensaje = editando ? `Se guardaron los cambios de ${datos.nombre}.` : `${datos.nombre} se agregó al catálogo.`;
      },
      error: () => {
        this.guardando = false;
        this.errorApi = 'No se pudo guardar en el servidor. Intenta de nuevo.';
      },
    });
  }

  /**
   * @description Elimina un juego del catálogo, previa confirmación.
   * @param p Juego que se elimina.
   */
  eliminar(p: Producto): void {
    if (!confirm(`¿Eliminar "${p.nombre}" del catálogo?`)) return;
    this.errorApi = '';
    this.tienda.eliminarProducto(p.id).subscribe({
      next: () => { if (this.idEditando === p.id) this.limpiar(); },
      error: () => (this.errorApi = `No se pudo eliminar ${p.nombre} en el servidor.`),
    });
  }

  /* ---------- Usuarios ---------- */

  /**
   * @description Indica si la fila es la cuenta conectada. No se puede quitar el rol ni borrar la cuenta propia, para no quedar sin administrador.
   * @param u Usuario de la fila.
   * @returns `true` si es la cuenta propia.
   */
  esYo(u: Usuario): boolean {
    return u.usuario === this.sesion.usuarioActual?.usuario;
  }

  /**
   * @description Evento `(change)` del select de rol: guarda el rol nuevo en la API (PUT). Si falla, el select vuelve al rol anterior.
   * @param u Usuario de la fila.
   * @param evento Evento del select.
   */
  cambiarRol(u: Usuario, evento: Event): void {
    const select = evento.target as HTMLSelectElement;
    this.errorUsuarios = '';
    this.sesion.actualizarUsuario(u.usuario, { rol: select.value as Usuario['rol'] }).subscribe({
      error: () => {
        select.value = u.rol; // vuelve al rol que tenía
        this.errorUsuarios = `No se pudo cambiar el rol de ${u.usuario} en el servidor.`;
      },
    });
  }

  /**
   * @description Elimina una cuenta en la API (DELETE), previa confirmación.
   * @param u Usuario que se elimina.
   */
  eliminarUsuario(u: Usuario): void {
    if (!confirm(`¿Eliminar la cuenta "${u.usuario}"?`)) return;
    this.errorUsuarios = '';
    this.sesion.eliminarUsuario(u.usuario).subscribe({
      error: () => (this.errorUsuarios = `No se pudo eliminar la cuenta ${u.usuario} en el servidor.`),
    });
  }
}
