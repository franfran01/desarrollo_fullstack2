import { AbstractControl, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/**
 * Validadores de los formularios reactivos. Los que trae Angular (`Validators`)
 * se combinan con estos propios para cubrir las reglas de la actividad.
 *
 * @usageNotes
 * ```ts
 * formulario = inject(FormBuilder).nonNullable.group(
 *   {
 *     correo: ['', [obligatorio, correo]],
 *     clave: ['', [obligatorio, ...reglasClave]],
 *     repetir: ['', obligatorio],
 *     fecha: ['', [obligatorio, edadMinima(13)]],
 *   },
 *   { validators: camposIguales('clave', 'repetir') }
 * );
 * ```
 */

/**
 * Como `Validators.required`, pero un texto con solo espacios también cuenta como vacío.
 * @param control Campo que se valida.
 * @returns `{ required: true }` si está vacío; `null` si tiene texto.
 */
export const obligatorio: ValidatorFn = (control) =>
  String(control.value ?? '').trim() ? null : { required: true };

/**
 * Formato de correo con dominio. `Validators.email` acepta "ana@correo"; este exige algo como "ana@correo.cl".
 * Si no cumple, el error es `pattern`.
 */
export const correo: ValidatorFn = Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/);

/**
 * Exige al menos un número y una letra mayúscula. El largo lo revisan `minLength` y `maxLength`.
 * @param control Campo de contraseña.
 * @returns `sinNumero` y/o `sinMayuscula`, o `null` si cumple (o si está vacío).
 */
export const claveSegura: ValidatorFn = (control) => {
  const clave = String(control.value ?? '');
  if (!clave) return null;
  const errores: ValidationErrors = {};
  if (!/\d/.test(clave)) errores['sinNumero'] = true;
  if (!/[A-Z]/.test(clave)) errores['sinMayuscula'] = true;
  return Object.keys(errores).length ? errores : null;
};

/**
 * Las 4 reglas de seguridad de la contraseña: mínimo 6 caracteres, máximo 18,
 * al menos un número y al menos una mayúscula.
 */
export const reglasClave: ValidatorFn[] = [Validators.minLength(6), Validators.maxLength(18), claveSegura];

/**
 * Calcula la edad cumplida a una fecha.
 * @param fecha Fecha de nacimiento en formato `AAAA-MM-DD` (como la entrega el input date).
 * @param hoy Fecha de referencia; por defecto, hoy. Se puede cambiar en las pruebas.
 * @returns Años cumplidos.
 */
export function calcularEdad(fecha: string, hoy = new Date()): number {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  let edad = hoy.getFullYear() - anio;
  const yaCumplio = hoy.getMonth() + 1 > mes || (hoy.getMonth() + 1 === mes && hoy.getDate() >= dia);
  if (!yaCumplio) edad--;
  return edad;
}

/**
 * Crea un validador que exige una edad mínima a partir de la fecha de nacimiento.
 * @param minima Edad mínima en años (en el registro, 13).
 * @returns Validador que devuelve `edadMinima`, `fechaInvalida` o `null`.
 */
export function edadMinima(minima: number): ValidatorFn {
  return (control) => {
    if (!control.value) return null;
    const edad = calcularEdad(control.value);
    if (Number.isNaN(edad) || edad > 120) return { fechaInvalida: true };
    return edad < minima ? { edadMinima: { minima, actual: edad } } : null;
  };
}

/**
 * Validador de grupo que compara dos campos del mismo `FormGroup` (por ejemplo, las dos contraseñas).
 * @param campo Nombre del primer campo.
 * @param repetir Nombre del campo que debe ser igual.
 * @returns Validador que devuelve `{ clavesDistintas: true }` si no coinciden.
 */
export function camposIguales(campo: string, repetir: string): ValidatorFn {
  return (grupo: AbstractControl) =>
    grupo.get(campo)?.value === grupo.get(repetir)?.value ? null : { clavesDistintas: true };
}

/**
 * Traduce el primer error del campo a un mensaje en español para mostrarlo bajo el input.
 * @param control Campo del formulario.
 * @returns Mensaje de error, o texto vacío si el campo es válido.
 */
export function mensajeError(control: AbstractControl | null): string {
  const e = control?.errors;
  if (!e) return '';
  if (e['required']) return 'Este campo es obligatorio.';
  if (e['pattern']) return 'Escribe un correo válido, por ejemplo nombre@correo.cl.';
  if (e['minlength']) return `Debe tener al menos ${e['minlength'].requiredLength} caracteres.`;
  if (e['maxlength']) return `Debe tener como máximo ${e['maxlength'].requiredLength} caracteres.`;
  if (e['sinNumero'] && e['sinMayuscula']) return 'Debe incluir al menos un número y una letra mayúscula.';
  if (e['sinNumero']) return 'Debe incluir al menos un número.';
  if (e['sinMayuscula']) return 'Debe incluir al menos una letra mayúscula.';
  if (e['edadMinima']) return `Debes tener al menos ${e['edadMinima'].minima} años para registrarte.`;
  if (e['fechaInvalida']) return 'Ingresa una fecha de nacimiento válida.';
  if (e['min']) return `El valor mínimo es ${e['min'].min}.`;
  if (e['max']) return `El valor máximo es ${e['max'].max}.`;
  return 'Revisa este campo.';
}
