import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import db from '../../../api/db.inicial.json';
import { Usuario } from '../datos/datos';
import { SesionService } from './sesion.service';

describe('SesionService', () => {
  let sesion: SesionService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    sesion = TestBed.inject(SesionService);
    http = TestBed.inject(HttpTestingController);

    // Simula la respuesta de GET api/usuarios (copia, para que cada prueba parta igual)
    sesion.cargarUsuarios().subscribe();
    http.expectOne('api/usuarios').flush(structuredClone(db.usuarios) as Usuario[]);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('lee las cuentas desde la API e inicia sesión con usuario o correo', () => {
    expect(sesion.usuarios.length).toBe(2);
    expect(sesion.iniciarSesion('ADMIN@dadoloco.cl', 'Admin123')?.rol).toBe('admin');
    expect(sesion.esAdmin).toBeTrue();
    expect(sesion.puedeComprar).toBeFalse();
    sesion.cerrarSesion();
    expect(sesion.usuarioActual).toBeNull();
    expect(sesion.puedeComprar).toBeTrue();
  });

  it('recuerda la sesión al recargar la página y la olvida al cerrarla', () => {
    sesion.iniciarSesion('cliente', 'Cliente123');
    expect(sessionStorage.getItem(SesionService.CLAVE_SESION)).toBe('cliente');

    // Simula recargar: un servicio nuevo vuelve a leer las cuentas
    const otra = TestBed.runInInjectionContext(() => new SesionService());
    otra.cargarUsuarios().subscribe();
    http.expectOne('api/usuarios').flush(structuredClone(db.usuarios) as Usuario[]);
    expect(otra.usuarioActual?.usuario).toBe('cliente');

    otra.cerrarSesion();
    expect(sessionStorage.getItem(SesionService.CLAVE_SESION)).toBeNull();
  });

  it('no registra un usuario o correo repetido y no llama a la API', () => {
    let creado: boolean | undefined;
    sesion.registrar({ usuario: 'otro', nombre: 'Otro', correo: 'cliente@dadoloco.cl', clave: 'Clave123', direccion: '' })
      .subscribe((r) => (creado = r));
    expect(creado).toBeFalse();
    http.expectNone('api/usuarios');
  });

  it('el perfil se guarda con PUT y la sesión ve los cambios', () => {
    sesion.iniciarSesion('cliente', 'Cliente123');
    sesion.actualizarUsuario('cliente', { nombre: 'Camila R.' }).subscribe();
    const req = http.expectOne('api/usuarios/cliente');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.clave).toBe('Cliente123'); // no se pierden los demás datos
    req.flush(req.request.body);
    expect(sesion.usuarioActual?.nombre).toBe('Camila R.');
  });

  it('el administrador elimina una cuenta con DELETE', () => {
    sesion.eliminarUsuario('cliente').subscribe();
    const req = http.expectOne('api/usuarios/cliente');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
    expect(sesion.buscarUsuario('cliente')).toBeUndefined();
  });
});
