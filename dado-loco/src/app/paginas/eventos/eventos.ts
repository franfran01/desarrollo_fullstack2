import { Component, inject, OnInit } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Evento } from '../../datos/datos';
import { PesoPipe } from '../../servicios/peso.pipe';
import { TiendaService } from '../../servicios/tienda.service';

/**
 * @description
 * Próximos eventos de la tienda. Al iniciar se suscribe al Observable de
 * {@link TiendaService.eventos}, que lee `public/datos/eventos.json`, y los muestra en una tabla.
 */
@Component({
  selector: 'app-eventos',
  imports: [NgFor, NgIf, DatePipe, PesoPipe],
  templateUrl: './eventos.html',
})
export class Eventos implements OnInit {
  /** Tienda: entrega el Observable con los eventos. */
  private tienda = inject(TiendaService);

  /** Eventos recibidos del JSON (vacío mientras carga). */
  eventos: Evento[] = [];
  /** `true` hasta que responde la petición. */
  cargando = true;
  /** Mensaje si el JSON no se pudo leer. */
  error = '';

  /** Pide los eventos al servicio apenas se crea la página. */
  ngOnInit(): void {
    this.tienda.eventos().subscribe({
      next: (lista) => {
        this.eventos = lista;
        this.cargando = false;
      },
      error: () => {
        this.error = 'No pudimos cargar los eventos. Intenta de nuevo más tarde.';
        this.cargando = false;
      },
    });
  }
}
