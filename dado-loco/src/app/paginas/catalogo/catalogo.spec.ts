import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Catalogo } from './catalogo';

describe('Catálogo', () => {
  let fixture: ComponentFixture<Catalogo>;
  let pagina: HTMLElement;

  // Nombres de las tarjetas en el orden en que aparecen en pantalla
  const nombres = () => Array.from(pagina.querySelectorAll('app-ficha-producto h3')).map((h) => h.textContent?.trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Catalogo);
    pagina = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('muestra todos los juegos con *ngFor y filtra por categoría', () => {
    expect(pagina.querySelectorAll('app-ficha-producto').length).toBe(12);

    fixture.componentInstance.filtros.controls.categoria.setValue('cartas');
    fixture.detectChanges();
    expect(nombres().sort()).toEqual(['Dobble', 'Exploding Kittens', 'UNO']);
  });

  it('muestra el mensaje de *ngIf cuando la búsqueda no encuentra nada', () => {
    fixture.componentInstance.filtros.controls.texto.setValue('ajedrez');
    fixture.detectChanges();
    expect(pagina.textContent).toContain('No encontramos juegos con esa búsqueda.');
  });

  it('el select de orden con [(ngModel)] reordena la lista', async () => {
    const select = pagina.querySelector<HTMLSelectElement>('#orden')!;
    select.value = select.options[1].value; // "Precio: menor a mayor"
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.orden).toBe('menor');
    expect(nombres()[0]).toBe('UNO'); // el más barato: $6.990
  });
});
