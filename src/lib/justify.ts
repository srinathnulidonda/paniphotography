// src/lib/justify.ts

export interface JustifiedRow {
  idx: number[];
  h: number;
}

export function justify(ars: number[], W: number, gap: number, target: number): JustifiedRow[] {
  const rows: JustifiedRow[] = [];
  let cur: number[] = [];
  let sum = 0;
  const rowH = (n: number, t: number) => (W - gap * (n - 1)) / t;
  const push = (idx: number[], t: number, last: boolean) => {
    let h = rowH(idx.length, t);
    if (last && h > target * 1.25) h = target;
    rows.push({ idx, h });
  };

  ars.forEach((ar, i) => {
    cur.push(i);
    sum += ar;
    const h = rowH(cur.length, sum);
    if (h <= target) {
      const keepLast = i === ars.length - 1 && h >= target * 0.7;
      if (
        cur.length > 1 &&
        !keepLast &&
        Math.abs(rowH(cur.length - 1, sum - ar) - target) < Math.abs(h - target)
      ) {
        cur.pop();
        push(cur, sum - ar, false);
        cur = [i];
        sum = ar;
      } else {
        push(cur, sum, false);
        cur = [];
        sum = 0;
      }
    }
  });
  if (cur.length) push(cur, sum, true);
  return rows;
}
