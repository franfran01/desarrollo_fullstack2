import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { TiendaService } from './servicios/tienda.service';

/**
 * Configuración global: manejo de errores, detección de cambios, router y HttpClient.
 * Al cambiar de página se vuelve arriba, y con un `#fragmento` (ej. `/#tienda`) baja a esa sección.
 * Antes de mostrar la primera página se espera a que la API entregue los productos (`GET api/productos`), así cualquier
 * ruta (por ejemplo `/producto/catan` abierta directo) ya encuentra el catálogo.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    provideHttpClient(),
    provideAppInitializer(() => firstValueFrom(inject(TiendaService).cargarProductos())),
  ]
};
