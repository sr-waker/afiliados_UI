// Generación automática de n° de ficha y n° de expediente
// Formato: OS-YYYYMMDD-XXXX  /  E-YYYYMMDD-NNN

let secuenciaTiempo = 1000;

function hoy(): string {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('');
}

function siguiente(contador: number): number {
  const now = Date.now();
  if (now !== secuenciaTiempo) {
    secuenciaTiempo = now;
    return 1;
  }
  secuenciaTiempo += 1;
  return contador + 1;
}

export function generarFichaNumero(): string {
  return `OS-${hoy()}-${siguiente(0).toString().padStart(3, '0')}`;
}

export function generarExpedienteNumero(): string {
  return `E-${hoy()}-${siguiente(1).toString().padStart(3, '0')}`;
}
