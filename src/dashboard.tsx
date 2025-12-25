/** @jsx createElement */
import { createElement, useState } from "./jsx-runtime";
import { Card, Button, Badge } from "./components";
import { DataService, type Category, type DataPoint } from "./data-service";
import { Chart, type ChartType } from "./chart";

// ============================================================
// Lab 2 — Part 4
// Exercise 4.1: Dashboard Application (layout + controls + realtime)
// ============================================================

const svc = new DataService();

export const Dashboard = () => {
  const [getType, setType] = useState<ChartType>("bar");
  const [getCat, setCat] = useState<Category>("Sales");
  const [getData, setData] = useState<DataPoint[]>(svc.generateMockData(12, "Sales"));
  const [getLive, setLive] = useState<boolean>(true);

  const refresh = () => {
    setData(svc.generateMockData(12, getCat()));
  };

 // src/dashboard.tsx (FIX)
const data = getData();

const tick = () => {
  if (!getLive()) return;
  setData(svc.simulateRealtimeUpdate(getData()));
};


  const sum = data.reduce((s, d) => s + d.value, 0);

  const TypeBtn = (t: ChartType, label: string) => (
    <Button
      className={getType() === t ? "btn--primary" : "btn--secondary"}
      onClick={() => setType(t)}
    >
      {label}
    </Button>
  );

  const CatBtn = (c: Category) => (
    <Button
      className={getCat() === c ? "btn--primary" : "btn--secondary"}
      onClick={() => {
        setCat(c);
        setData(svc.generateMockData(12, c));
      }}
    >
      {c}
    </Button>
  );

  return (
    <div className="dashboard">
      <div className="header">
        <div>
          <div className="h1">Mini Dashboard</div>
          <div className="muted">JSX runtime + components + canvas chart</div>
        </div>
        <div className="row">
          <Badge tone={getLive() ? "good" : "warn"}>{getLive() ? "Live" : "Paused"}</Badge>
          <Button className="btn--ghost" onClick={() => setLive(!getLive())}>
            {getLive() ? "Pause" : "Resume"}
          </Button>
          <Button className="btn--ghost" onClick={refresh}>
            Refresh data
          </Button>
        </div>
      </div>

      <div className="grid">
        <Card title="Controls" className="stack">
          <div className="h2">Chart Type</div>
          <div className="row">{TypeBtn("bar", "Bar")}{TypeBtn("line", "Line")}{TypeBtn("pie", "Pie")}</div>

          <div className="h2" style={{ marginTop: "12px" }}>
            Category
          </div>
          <div className="row">{CatBtn("Sales")}{CatBtn("Orders")}{CatBtn("Users")}</div>

          <div className="divider"></div>
          <div className="muted">
            Total value: <b>{sum}</b> • Points: <b>{data.length}</b>
          </div>
        </Card>

        <Card title="Chart" className="stack">
          <Chart type={getType()} data={data} />
          <div className="muted">
            Tip: Toggle “Live” to see values change (simple simulation).
          </div>
        </Card>
      </div>
    </div>
  );
};
