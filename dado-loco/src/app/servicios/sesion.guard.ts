import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

/**
 * Guard para las páginas que necesitan sesión (`/perfil` y `/historial`).
 * Si no hay sesión, envía al login y guarda en `?volver=` la página pedida
 * para regresar a ella después de ingresar.
 *
 * @param _ruta Ruta que se quiere abrir (no se usa).
 * @param estado Estado del router; de aquí sale la URL pedida.
 * @returns `true` si hay sesión, o un `UrlTree` hacia `/login`.
 *
 * @usageNotes
 * ```ts
 * { path: 'perfil', component: Perfil, canActivate: [sesionGuard] }
 * ```
 */
export const sesionGuard: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  return sesion.usuarioActual ? true : inject(Router).createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};

/**
 * Guard para las páginas solo del administrador (`/admin`).
 * Sin sesión envía al login; con sesión de cliente envía a la portada.
 *
 * @param _ruta Ruta que se quiere abrir (no se usa).
 * @param estado Estado del router; de aquí sale la URL pedida.
 * @returns `true` si el usuario es administrador, o un `UrlTree` hacia `/login` o `/`.
 *
 * @usageNotes
 * ```ts
 * { path: 'admin', component: Admin, canActivate: [adminGuard] }
 * ```
 */
export const adminGuard: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  if (!sesion.usuarioActual) return router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
  return sesion.esAdmin ? true : router.createUrlTree(['/']);
};
