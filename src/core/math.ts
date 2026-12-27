export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/** Дробь в сокращённом виде: 6/4 → «3/2», 8/4 → «2». */
export function fractionText(num: number, den: number): string {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? String(n) : `${n}/${d}`;
}

/** Разбирает «12», «-3», «3/4», «2,5». Возвращает [числитель, знаменатель] или null. */
export function parseNumber(input: string): [number, number] | null {
  const text = input.replace(/\s+/g, '').replace('−', '-').replace(',', '.');
  const fraction = /^(-?\d+)\/(\d+)$/.exec(text);
  if (fraction) {
    const den = Number(fraction[2]);
    return den === 0 ? null : [Number(fraction[1]), den];
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  const decimals = text.split('.')[1]?.length ?? 0;
  const den = 10 ** decimals;
  return [Math.round(Number(text) * den), den];
}

export function plural(n: number, one: string, few: string, many: string): string {
  const mod100 = Math.abs(n) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}
