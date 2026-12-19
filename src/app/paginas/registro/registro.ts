import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SesionService } from '../../servicios/sesion.service';
import { camposIguales, correo, edadMinima, mensajeError, obligatorio, reglasClave } from '../../servicios/validadores';

/**
 * @description
 * Registro de usuarios con formulario reactivo. Los campos y sus validaciones se definen aquí:
 * todos obligatorios salvo la dirección, correo con formato válido, contraseña con 4 reglas
 * de seguridad, las dos contraseñas iguales y edad mínima de 13 años.
 * Las cuentas nuevas se crean con rol `cliente`.
 */
@Component({
  selector: 'app-registro',
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
})
export class Registro {
  /** Sesión: crea la cuenta. */
  private sesion = inject(SesionService);
  /** Constructor de formularios reactivos. */
  private fb = inject(FormBuilder);

  /** Formulario reactivo de registro con todas sus validaciones. */
  formulario = this.fb.nonNullable.group(
    {
      nombre: ['', obligatorio],
      usuario: ['', obligatorio],
      correo: ['', [obligatorio, correo]],
      clave: ['', [obligatorio, ...reglasClave]],
      repetir: ['', obligatorio],
      fecha: ['', [obligatorio, edadMinima(13)]],
      direccion: [''], // opcional: sin validaciones
    },
    { validators: camposIguales('clave', 'repetir') }
  );

  /** Mensaje general del formulario. */
  mensaje = '';
  /** Color del mensaje (`success` o `danger`). */
  tipoMensaje = 'success';

  /**
   * @description Mensaje de error de un campo. Se muestra recién cuando el usuario pasó por el campo o intentó enviar.
   * @param campo Nombre del campo.
   * @returns Texto del error, o vacío.
   */
  error(campo: string): string {
    const control = this.formulario.get(campo);
    if (!control?.touched) return '';
    if (campo === 'repetir' && control.valid && this.formulario.hasError('clavesDistintas')) {
      return 'Las contraseñas no coinciden.';
    }
    return mensajeError(control);
  }

  /** @description Valida el formulario y registra la cuenta en la API (POST `api/usuarios`) si el usuario y el correo no existen. */
  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensaje = 'Revisa los campos marcados en rojo.';
      this.tipoMensaje = 'danger';
      return;
    }

    const datos = this.formulario.getRawValue();
    const usuario = datos.usuario.trim();
    this.sesion.registrar({
      usuario,
      nombre: datos.nombre.trim(),
      correo: datos.correo.trim(),
      clave: datos.clave,
      fecha: datos.fecha,
      direccion: datos.direccion.trim(),
    }).subscribe({
      next: (creado) => {
        if (!creado) {
          this.mensaje = 'Ese nombre de usuario o correo ya está registrado.';
          this.tipoMensaje = 'danger';
          return;
        }
        this.limpiar();
        this.mensaje = `¡Registro exitoso! Te damos la bienvenida a Dado Loco, ${usuario}. Ya puedes iniciar sesión.`;
        this.tipoMensaje = 'success';
      },
      error: () => {
        this.mensaje = 'No se pudo guardar la cuenta en el servidor. Intenta de nuevo.';
        this.tipoMensaje = 'danger';
      },
    });
  }

  /** @description Botón Limpiar: vacía el formulario y el mensaje. */
  limpiar(): void {
    this.formulario.reset();
    this.mensaje = '';
  }
}
