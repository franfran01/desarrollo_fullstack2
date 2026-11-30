import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { correo, mensajeError, obligatorio } from '../../servicios/validadores';

/**
 * @description
 * Recuperar contraseña. Valida el correo y muestra un mensaje de confirmación.
 * Es una simulación: no se envía ningún correo.
 */
@Component({
  selector: 'app-recuperar',
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './recuperar.html',
})
export class Recuperar {
  /** Formulario reactivo con el correo (obligatorio y con formato válido). */
  formulario = inject(FormBuilder).nonNullable.group({
    correo: ['', [obligatorio, correo]],
  });
  /** Mensaje de confirmación. */
  mensaje = '';

  /**
   * @description Mensaje de error del correo, solo si el usuario ya pasó por el campo.
   * @returns Texto del error, o vacío.
   */
  get error(): string {
    const control = this.formulario.controls.correo;
    return control.touched ? mensajeError(control) : '';
  }

  /** @description Valida el correo y muestra el mensaje (el mismo exista o no la cuenta). */
  enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    // Mensaje igual exista o no la cuenta, como en los sitios reales
    this.mensaje = `Si existe una cuenta con ${this.formulario.getRawValue().correo.trim()}, te enviamos un enlace para crear una contraseña nueva. (Simulación: no se envía ningún correo.)`;
    this.formulario.reset();
  }
}
