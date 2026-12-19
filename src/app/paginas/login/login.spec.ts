import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import db from '../../../../api/db.inicial.json';
import { Usuario } from '../../datos/datos';
import { SesionService } from '../../servicios/sesion.service';
import { Login } from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let componente: Login;
  let sesion: SesionService;
  let router: Router;
  let parametros: Record<string, string>;

  beforeEach(async () => {
    parametros = {};
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // Ruta falsa para poder simular el parámetro ?volver=
        { provide: ActivatedRoute, useValue: { snapshot: { get queryParamMap() { return convertToParamMap(parametros); } } } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    componente = fixture.componentInstance;
    sesion = TestBed.inject(SesionService);
    sesion.usuarios = structuredClone(db.usuarios) as Usuario[]; // como si ya hubiera respondido GET api/usuarios
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();
  });

  it('con datos incorrectos muestra un error y no inicia sesión', () => {
    componente.formulario.setValue({ usuario: 'cliente', clave: 'otraClave1' });
    componente.ingresar();
    fixture.detectChanges();

    expect(sesion.usuarioActual).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Usuario o contraseña incorrectos.');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('envía a cada rol a su página: administrador a /admin y cliente a /catalogo', () => {
    componente.formulario.setValue({ usuario: 'admin', clave: 'Admin123' });
    componente.ingresar();
    expect(router.navigate).toHaveBeenCalledWith(['/admin']);

    componente.formulario.setValue({ usuario: 'cliente@dadoloco.cl', clave: 'Cliente123' });
    componente.ingresar();
    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
    expect(sesion.usuarioActual?.rol).toBe('cliente');
  });

  it('vuelve a la página que pidió sesión, pero solo si es una ruta propia', () => {
    parametros = { volver: '/carrito' };
    componente.formulario.setValue({ usuario: 'cliente', clave: 'Cliente123' });
    componente.ingresar();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/carrito');

    parametros = { volver: '//sitio-externo.com' };
    componente.ingresar();
    expect(router.navigateByUrl).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
  });
});
