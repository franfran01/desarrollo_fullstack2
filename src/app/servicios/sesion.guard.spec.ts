import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { adminGuard, sesionGuard } from './sesion.guard';
import db from '../../../api/db.inicial.json';
import { Usuario } from '../datos/datos';
import { SesionService } from './sesion.service';

describe('Guards de sesión y rol', () => {
  let sesion: SesionService;
  let router: Router;
  const ruta = {} as ActivatedRouteSnapshot;
  const estado = (url: string) => ({ url }) as RouterStateSnapshot;

  // Los guards usan inject(), así que se ejecutan dentro del contexto de inyección de TestBed
  const ejecutar = (guard: typeof sesionGuard, url: string) =>
    TestBed.runInInjectionContext(() => guard(ruta, estado(url)));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    sesion = TestBed.inject(SesionService);
    sesion.usuarios = structuredClone(db.usuarios) as Usuario[]; // como si ya hubiera respondido GET api/usuarios
    router = TestBed.inject(Router);
  });

  it('sin sesión envía al login y recuerda la página pedida', () => {
    const resultado = ejecutar(sesionGuard, '/perfil') as UrlTree;
    expect(router.serializeUrl(resultado)).toBe('/login?volver=%2Fperfil');
  });

  it('un cliente puede ver su perfil pero no la administración', () => {
    sesion.iniciarSesion('cliente', 'Cliente123');
    expect(ejecutar(sesionGuard, '/perfil')).toBeTrue();

    const resultado = ejecutar(adminGuard, '/admin') as UrlTree;
    expect(router.serializeUrl(resultado)).toBe('/');
  });

  it('el administrador puede entrar a la administración', () => {
    sesion.iniciarSesion('admin', 'Admin123');
    expect(ejecutar(adminGuard, '/admin')).toBeTrue();
  });
});
