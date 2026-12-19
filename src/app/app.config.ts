import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs';

import { routes } from './app.routes';
import { SesionService } from './servicios/sesion.service';
import { TiendaService } from './servicios/tienda.service';

/**
 * Configuración global: manejo de errores, detección de cambios, router y HttpClient.
 * Al cambiar de página se vuelve arriba, y con un `#fragmento` (ej. `/#tienda`) baja a esa sección.
 * Antes de mostrar la primera página se espera a que la API entregue los productos, los usuarios y los pedidos
 * (`GET api/productos`, `api/usuarios` y `api/pedidos`), así cualquier ruta (por ejemplo `/producto/catan`
 * abierta directo) ya encuentra los datos.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' })),
    provideHttpClient(),
    provideAppInitializer(() => {
      const tienda = inject(TiendaService);
      return firstValueFrom(forkJoin([tienda.cargarProductos(), inject(SesionService).cargarUsuarios(), tienda.cargarPedidos()]));
    }),
  ]
};
