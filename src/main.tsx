/** @jsx createElement */
import {
  createElement,
  mount,
  setRerender,
  beginRenderCycle,
  resetHooks
} from "./jsx-runtime";

import "./styles.css";

import { Counter } from "./counter";
import { TodoApp } from "./todo-app";
import { Dashboard } from "./dashboard";
import { Card, Button } from "./components";

// ============================================================
// Lab 2 — Part 5
// Exercise 5.1: Main Entry Point (mount app)
// ============================================================

type Route = "dashboard" | "counter" | "todo";
let current: Route = "dashboard";

function App() {
  const NavBtn = (route: Route, label: string) => (
    <Button
      className={current === route ? "btn--primary" : "btn--secondary"}
      onClick={() => {
        current = route;

        // ✅ IMPORTANT: global hooks conflict across different pages
        // so reset hook store when switching route.
        resetHooks();

        rerender();
      }}
    >
      {label}
    </Button>
  );

  return (
    <div className="app">
      <div className="shell">
        <Card className="nav">
          <div className="row row--between">
            <div>
              <div className="brand">Lab 2</div>
              <div className="muted">JSX + TypeScript (no React)</div>
            </div>
            <div className="row">
              {NavBtn("dashboard", "Dashboard")}
              {NavBtn("counter", "Counter")}
              {NavBtn("todo", "Todo")}
            </div>
          </div>
        </Card>

        {current === "dashboard" ? <Dashboard /> : null}
        {current === "counter" ? <Counter initialCount={0} /> : null}
        {current === "todo" ? <TodoApp /> : null}

        <div className="footer muted">
          Built with a tiny JSX runtime (createElement + renderToDOM).
        </div>
      </div>
    </div>
  );
}

const root = document.getElementById("app") as HTMLElement;

function rerender() {
  // ✅ reset hook cursor once per render
  beginRenderCycle();
  mount(<App />, root);
}

setRerender(rerender);
rerender();
