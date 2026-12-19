import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { SesionService } from '../../servicios/sesion.service';
import { camposIguales, correo, mensajeError, obligatorio, reglasClave } from '../../servicios/validadores';

/**
 * @description
 * Modificación de perfil. Permite cambiar nombre, correo, dirección y, de forma opcional,
 * la contraseña (con las mismas reglas del registro). La ruta tiene {@link sesionGuard},
 * así que aquí siempre hay un usuario conectado.
 */
@Component({
  selector: 'app-perfil',
  imports: [NgIf, ReactiveFormsModule],
  templateUrl: './perfil.html',
})
export class Perfil {
  /** Sesión: usuario conectado. */
  sesion = inject(SesionService);
  /** Constructor de formularios reactivos. */
  private fb = inject(FormBuilder);

  /**
   * Copia de los datos del usuario: se editan aquí y solo se guardan al enviar.
   * La contraseña nueva es opcional, pero si se escribe debe cumplir las reglas del registro.
   */
  formulario = this.fb.nonNullable.group(
    {
      usuario: [{ value: '', disabled: true }],
      nombre: ['', obligatorio],
      correo: ['', [obligatorio, correo]],
      direccion: [''],
      clave: ['', reglasClave],
      repetir: [''],
    },
    { validators: camposIguales('clave', 'repetir') }
  );
  /** Mensaje de confirmación después de guardar. */
  mensaje = '';
  /** Mensaje si la API no pudo guardar los cambios. */
  errorApi = '';

  /** @description Carga los datos del usuario al abrir la página. */
  constructor() {
    this.cargar();
  }

  /** @description Copia los datos del usuario conectado al formulario. */
  cargar(): void {
    const u = this.sesion.usuarioActual;
    this.formulario.reset({
      usuario: u?.usuario ?? '',
      nombre: u?.nombre ?? '',
      correo: u?.correo ?? '',
      direccion: u?.direccion ?? '',
      clave: '',
      repetir: '',
    });
  }

  /**
   * @description Mensaje de error de un campo, solo si el usuario ya pasó por él.
   * @param campo Nombre del campo.
   * @returns Texto del error, o vacío.
   */
  error(campo: string): string {
    const control = this.formulario.get(campo);
    if (!control?.touched) return '';
    if (campo === 'repetir' && this.formulario.hasError('clavesDistintas')) return 'Las contraseñas no coinciden.';
    return mensajeError(control);
  }

  /** @description Descarta los cambios y vuelve a los datos guardados. */
  deshacer(): void {
    this.cargar();
    this.mensaje = '';
  }

  /** @description Valida el formulario y guarda los cambios del perfil en la API (PUT `api/usuarios/:id`). */
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensaje = '';
      return;
    }
    const datos = this.formulario.getRawValue();
    const cambios: { nombre: string; correo: string; direccion: string; clave?: string } = {
      nombre: datos.nombre.trim(),
      correo: datos.correo.trim(),
      direccion: datos.direccion.trim(),
    };
    if (datos.clave) cambios.clave = datos.clave;
    this.errorApi = '';
    this.sesion.actualizarUsuario(datos.usuario, cambios).subscribe({
      next: () => {
        this.cargar();
        this.mensaje = 'Tus datos se guardaron correctamente.';
      },
      error: () => (this.errorApi = 'No se pudieron guardar los cambios en el servidor. Intenta de nuevo.'),
    });
  }
}
