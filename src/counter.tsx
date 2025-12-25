/** @jsx createElement */
import { createElement, useState } from "./jsx-runtime";
import { Button, Card, Badge } from "./components";

// ============================================================
// Lab 2 — Part 2
// Exercise 2.1: Simple Counter Component
// ============================================================

export interface CounterProps {
  initialCount?: number;
}

export const Counter = (props: CounterProps) => {
  const start = props.initialCount ?? 0;
  const [getCount, setCount] = useState<number>(start);

  const inc = () => setCount(getCount() + 1);
  const dec = () => setCount(getCount() - 1);
  const reset = () => setCount(start);

  const count = getCount();
  const tone = count > 0 ? "good" : count < 0 ? "warn" : "info";

  return (
    <Card title="Counter" className="stack">
      <div className="row row--between">
        <div className="h2">Count: {count}</div>
        <Badge tone={tone}>{count > 0 ? "Positive" : count < 0 ? "Negative" : "Zero"}</Badge>
      </div>

      <div className="row">
        <Button className="btn--primary" onClick={inc}>
          + Increment
        </Button>
        <Button className="btn--secondary" onClick={dec}>
          − Decrement
        </Button>
        <Button className="btn--ghost" onClick={reset}>
          Reset
        </Button>
      </div>
    </Card>
  );
};
