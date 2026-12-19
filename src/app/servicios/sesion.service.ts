import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, tap, throwError } from 'rxjs';
import { Usuario } from '../datos/datos';

/**
 * @description
 * Usuarios y sesión. Las cuentas vienen de la API REST (`api/usuarios`, archivo `api/db.json`):
 * se leen con GET al iniciar la app, el registro las crea con POST, el perfil y el cambio de rol
 * las modifican con PUT y el administrador las elimina con DELETE. Quién está conectado se recuerda en
 * `sessionStorage` (solo el nombre de usuario), así la sesión sigue al recargar y se cierra al cerrar la pestaña.
 *
 * @usageNotes
 * ```ts
 * sesion = inject(SesionService);
 *
 * this.sesion.iniciarSesion('cliente', 'Cliente123'); // Usuario o null
 * if (this.sesion.esAdmin) { ... }
 * this.sesion.registrar(datos).subscribe((creado) => ...);
 * ```
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  /** Ruta de la colección de usuarios en la API REST. */
  static readonly API = 'api/usuarios';

  /** Clave de `sessionStorage` donde se guarda el nombre del usuario conectado. */
  static readonly CLAVE_SESION = 'dadoloco-sesion';

  /** Cliente HTTP con el que se consume la API REST. */
  private http = inject(HttpClient);

  /** Todas las cuentas registradas: lo que trajo {@link cargarUsuarios}, con los cambios posteriores. */
  usuarios: Usuario[] = [];

  /** Usuario conectado, o `null` si nadie ha iniciado sesión. */
  usuarioActual: Usuario | null = null;

  /**
   * @description Indica si el usuario conectado tiene rol de administrador.
   * @returns `true` solo si hay sesión y el rol es `admin`.
   */
  get esAdmin(): boolean {
    return this.usuarioActual?.rol === 'admin';
  }

  /**
   * @description Los visitantes y los clientes pueden comprar; el administrador no.
   * @returns `true` si se deben mostrar los botones de compra.
   */
  get puedeComprar(): boolean {
    return !this.esAdmin;
  }

  /**
   * @description GET `api/usuarios`: lee las cuentas, las guarda en {@link usuarios} y recupera la sesión
   * que había antes de recargar la página (si la cuenta todavía existe).
   * @returns Observable con la lista de cuentas.
   */
  cargarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(SesionService.API).pipe(tap((lista) => {
      this.usuarios = lista;
      const guardado = sessionStorage.getItem(SesionService.CLAVE_SESION);
      this.usuarioActual = lista.find((u) => u.usuario === guardado) ?? null;
    }));
  }

  /**
   * @description Busca una cuenta por nombre de usuario o por correo, sin importar mayúsculas.
   * @param texto Nombre de usuario o correo.
   * @returns La cuenta encontrada, o `undefined`.
   */
  buscarUsuario(texto: string): Usuario | undefined {
    const buscado = texto.trim().toLowerCase();
    return this.usuarios.find((u) => u.usuario.toLowerCase() === buscado || u.correo.toLowerCase() === buscado);
  }

  /**
   * @description Inicia sesión si el usuario (o correo) y la contraseña coinciden con una cuenta de la API.
   * @param usuarioOCorreo Nombre de usuario o correo.
   * @param clave Contraseña escrita en el login.
   * @returns El usuario conectado, o `null` si los datos no coinciden.
   */
  iniciarSesion(usuarioOCorreo: string, clave: string): Usuario | null {
    const usuario = this.buscarUsuario(usuarioOCorreo);
    if (!usuario || usuario.clave !== clave) return null;
    this.usuarioActual = usuario;
    sessionStorage.setItem(SesionService.CLAVE_SESION, usuario.usuario);
    return usuario;
  }

  /** @description Cierra la sesión actual. */
  cerrarSesion(): void {
    this.usuarioActual = null;
    sessionStorage.removeItem(SesionService.CLAVE_SESION);
  }

  /**
   * @description POST `api/usuarios`: crea una cuenta nueva, siempre con rol `cliente`.
   * @param datos Datos del formulario de registro (todo menos el id y el rol).
   * @returns Observable con `false` si el nombre de usuario o el correo ya existen (no llama a la API),
   * o `true` cuando la API guardó la cuenta.
   */
  registrar(datos: Omit<Usuario, 'id' | 'rol'>): Observable<boolean> {
    if (this.buscarUsuario(datos.usuario) || this.buscarUsuario(datos.correo)) return of(false);
    const nuevo: Usuario = { id: datos.usuario, ...datos, rol: 'cliente' };
    return this.http.post<Usuario>(SesionService.API, nuevo).pipe(
      tap((guardado) => this.usuarios.push(guardado)),
      map(() => true),
    );
  }

  /**
   * @description PUT `api/usuarios/:id`: modifica los datos de una cuenta. Se busca por usuario porque ese dato no se puede cambiar.
   * Si es la cuenta conectada, la sesión ve los cambios al instante.
   * @param usuario Nombre de usuario de la cuenta.
   * @param cambios Campos que se quieren actualizar.
   * @returns Observable con la cuenta tal como quedó guardada.
   */
  actualizarUsuario(usuario: string, cambios: Partial<Omit<Usuario, 'id' | 'usuario'>>): Observable<Usuario> {
    const encontrado = this.usuarios.find((u) => u.usuario === usuario);
    if (!encontrado) return throwError(() => new Error(`No existe el usuario ${usuario}`));
    return this.http.put<Usuario>(`${SesionService.API}/${encontrado.id}`, { ...encontrado, ...cambios })
      .pipe(tap((guardado) => Object.assign(encontrado, guardado)));
  }

  /**
   * @description DELETE `api/usuarios/:id`: elimina una cuenta (lo usa el administrador).
   * @param usuario Nombre de usuario de la cuenta.
   * @returns Observable que completa al eliminarse.
   */
  eliminarUsuario(usuario: string): Observable<unknown> {
    const encontrado = this.usuarios.find((u) => u.usuario === usuario);
    return this.http.delete(`${SesionService.API}/${encontrado?.id ?? usuario}`)
      .pipe(tap(() => (this.usuarios = this.usuarios.filter((u) => u.usuario !== usuario))));
  }
}
