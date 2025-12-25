// src/data-service.ts
// ============================================================
// Lab 2 — Part 4
// Exercise 4.1: Data Service (mock + realtime simulation)
// ============================================================

export type Category = "Sales" | "Orders" | "Users";

export interface DataPoint {
  label: string;
  value: number;
  category: Category;
  ts: number;
}

export class DataService {
  private seed = 1;

  private rnd() {
    // simple deterministic pseudo-random
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  generateMockData(count = 12, category: Category = "Sales"): DataPoint[] {
    const now = Date.now();
    const labels = Array.from({ length: count }, (_, i) => `P${i + 1}`);

    return labels.map((label, i) => ({
      label,
      value: Math.round(20 + this.rnd() * 80 + i * (5 * this.rnd())),
      category,
      ts: now - (count - i) * 60000
    }));
  }

  simulateRealtimeUpdate(data: DataPoint[]): DataPoint[] {
    // mutate last point a bit
    if (data.length === 0) return data;
    const last = data[data.length - 1];
    const bump = Math.round((this.rnd() - 0.5) * 20);
    const next = { ...last, value: Math.max(0, last.value + bump), ts: Date.now() };
    return [...data.slice(0, -1), next];
  }

  filterByCategory(data: DataPoint[], category: Category): DataPoint[] {
    return data.filter((d) => d.category === category);
  }
}
