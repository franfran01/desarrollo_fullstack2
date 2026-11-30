import { Injectable } from '@angular/core';
import { CUENTAS_DEMO, Usuario } from '../datos/datos';

/**
 * @description
 * Usuarios y sesión simulados en memoria. Parte con las dos cuentas de prueba
 * ({@link CUENTAS_DEMO}) y guarda quién está conectado y con qué rol.
 * Al recargar el navegador vuelve a los datos iniciales.
 *
 * @usageNotes
 * ```ts
 * sesion = inject(SesionService);
 *
 * this.sesion.iniciarSesion('cliente', 'Cliente123'); // Usuario o null
 * if (this.sesion.esAdmin) { ... }
 * ```
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  /** Todas las cuentas registradas (copia de las cuentas de prueba más las nuevas). */
  usuarios: Usuario[] = structuredClone(CUENTAS_DEMO);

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
   * @description Busca una cuenta por nombre de usuario o por correo, sin importar mayúsculas.
   * @param texto Nombre de usuario o correo.
   * @returns La cuenta encontrada, o `undefined`.
   */
  buscarUsuario(texto: string): Usuario | undefined {
    const buscado = texto.trim().toLowerCase();
    return this.usuarios.find((u) => u.usuario.toLowerCase() === buscado || u.correo.toLowerCase() === buscado);
  }

  /**
   * @description Inicia sesión si el usuario (o correo) y la contraseña coinciden.
   * @param usuarioOCorreo Nombre de usuario o correo.
   * @param clave Contraseña escrita en el login.
   * @returns El usuario conectado, o `null` si los datos no coinciden.
   */
  iniciarSesion(usuarioOCorreo: string, clave: string): Usuario | null {
    const usuario = this.buscarUsuario(usuarioOCorreo);
    if (!usuario || usuario.clave !== clave) return null;
    this.usuarioActual = usuario;
    return usuario;
  }

  /** @description Cierra la sesión actual. */
  cerrarSesion(): void {
    this.usuarioActual = null;
  }

  /**
   * @description Crea una cuenta nueva, siempre con rol `cliente`.
   * @param datos Datos del formulario de registro (todo menos el rol).
   * @returns `false` si el nombre de usuario o el correo ya existen; `true` si se creó.
   */
  registrar(datos: Omit<Usuario, 'rol'>): boolean {
    if (this.buscarUsuario(datos.usuario) || this.buscarUsuario(datos.correo)) return false;
    this.usuarios.push({ ...datos, rol: 'cliente' });
    return true;
  }

  /**
   * @description Modifica los datos de una cuenta. Se busca por usuario porque ese dato no se puede cambiar.
   * @param usuario Nombre de usuario de la cuenta.
   * @param cambios Campos que se quieren actualizar.
   */
  actualizarUsuario(usuario: string, cambios: Partial<Usuario>): void {
    const encontrado = this.usuarios.find((u) => u.usuario === usuario);
    if (encontrado) Object.assign(encontrado, cambios);
  }

  /**
   * @description Elimina una cuenta (lo usa el administrador).
   * @param usuario Nombre de usuario de la cuenta.
   */
  eliminarUsuario(usuario: string): void {
    this.usuarios = this.usuarios.filter((u) => u.usuario !== usuario);
  }
}
