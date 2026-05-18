export interface Complex {
  re: number;
  im: number;
}

export function square(z: Complex): Complex {
  return {
    re: z.re * z.re - z.im * z.im,
    im: 2 * z.re * z.im,
  };
}

export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

export function magnitudeSquared(z: Complex): number {
  return z.re * z.re + z.im * z.im;
}
