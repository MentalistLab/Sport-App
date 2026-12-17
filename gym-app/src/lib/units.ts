export type Unit = 'kg' | 'lb';
const F = 2.20462;
export const toUnit = (kg: number, u: Unit) => (u === 'kg' ? kg : Math.round(kg * F * 10) / 10);
export const fromUnit = (v: number, u: Unit) => (u === 'kg' ? v : v / F);
export const fmtNum = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');
