import { Pipe, PipeTransform } from '@angular/core';

/**
 * @description
 * Pipe que da formato de pesos chilenos a un monto.
 *
 * @usageNotes
 * ```html
 * <span>{{ 39990 | peso }}</span>  <!-- $39.990 -->
 * ```
 */
@Pipe({ name: 'peso' })
export class PesoPipe implements PipeTransform {
  /**
   * @description Convierte el número en texto con signo `$` y punto de miles.
   * @param monto Monto en pesos, por ejemplo `39990`.
   * @returns El monto con formato, por ejemplo `"$39.990"`.
   */
  transform(monto: number): string {
    return '$' + monto.toLocaleString('es-CL');
  }
}
