import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SesionService } from '../../servicios/sesion.service';
import { mensajeError, obligatorio } from '../../servicios/validadores';

/**
 * @description
 * Inicio de sesión con formulario reactivo. Acepta nombre de usuario o correo.
 * Después de ingresar vuelve a la página que pidió sesión (`?volver=`) o, si no hay,
 * envía al administrador a `/admin` y al cliente a `/catalogo`.
 */
@Component({
  selector: 'app-login',
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  /** Sesión: valida las credenciales. */
  private sesion = inject(SesionService);
  /** Router para redirigir después de ingresar. */
  private router = inject(Router);
  /** Ruta actual, de donde se lee `?volver=`. */
  private ruta = inject(ActivatedRoute);
  /** Constructor de formularios reactivos. */
  private fb = inject(FormBuilder);

  /** Formulario reactivo con usuario (o correo) y contraseña, ambos obligatorios. */
  formulario = this.fb.nonNullable.group({
    usuario: ['', obligatorio],
    clave: ['', obligatorio],
  });
  /** Mensaje cuando las credenciales no coinciden. */
  error = '';

  /**
   * @description Mensaje de error de un campo, solo si el usuario ya pasó por él.
   * @param campo Nombre del campo.
   * @returns Texto del error, o vacío.
   */
  errorCampo(campo: string): string {
    const control = this.formulario.get(campo);
    return control?.touched ? mensajeError(control) : '';
  }

  /** @description Valida el formulario, inicia sesión y redirige según el rol. */
  ingresar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const { usuario: texto, clave } = this.formulario.getRawValue();
    const usuario = this.sesion.iniciarSesion(texto, clave);
    // Mismo mensaje para usuario o contraseña: no revela qué cuentas existen
    if (!usuario) {
      this.error = 'Usuario o contraseña incorrectos.';
      return;
    }
    // Si venía de una página que pedía sesión (ej. /carrito), vuelve a ella; solo rutas propias
    const volver = this.ruta.snapshot.queryParamMap.get('volver');
    if (volver?.startsWith('/') && !volver.startsWith('//')) this.router.navigateByUrl(volver);
    else this.router.navigate([usuario.rol === 'admin' ? '/admin' : '/catalogo']);
  }
}
