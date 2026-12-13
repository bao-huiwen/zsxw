import { palaces } from "../knowledge/tradition";
import { positive } from "./calendar";
export function liuren(a: number, b: number, c: number) {
  let pos = 0;
  const steps = [a, b, c].map((n) => {
    const start = palaces[pos].name;
    pos = (pos + positive(n) - 1) % 6;
    return { start, n, end: palaces[pos].name };
  });
  return { steps, palace: palaces[pos] };
}
