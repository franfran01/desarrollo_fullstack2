import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Encabezado } from './componentes/encabezado/encabezado';
import { Pie } from './componentes/pie/pie';

/**
 * @description
 * Componente raíz de la aplicación. Integra el menú ({@link Encabezado}) y el pie ({@link Pie}),
 * que se repiten en todas las páginas, y el `router-outlet`, donde se muestra la página actual.
 *
 * @usageNotes
 * Se arranca en `main.ts` con `bootstrapApplication(App, appConfig)` y se dibuja en `<app-root>` de `index.html`.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Encabezado, Pie],
  templateUrl: './app.html',
})
export class App {}
