// src/components/insights/format.ts
export const number = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: 1 });

export const shortDate = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });