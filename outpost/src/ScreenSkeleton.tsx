import { Skeleton, SkeletonText } from "../../src";

function Rows({ n, cols }: { n: number; cols: string }) {
  return (
    <div className="op-sk-rows">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="op-sk-row" style={{ gridTemplateColumns: cols }}>
          <Skeleton height={20} shape="circle" /><Skeleton /><Skeleton width="70%" /><Skeleton width="60%" />
        </div>
      ))}
    </div>
  );
}

/** The shape of each screen while it loads, built from the Skeleton component. */
export function ScreenSkeleton({ route }: { route: string }) {
  if (route === "overview" || route === "identities") {
    return (
      <div className="op-grid op-grid--overview">
        <div className="op-col">
          {route === "overview" && <div className="op-card op-stack"><Skeleton width="40%" height={20} /><Skeleton shape="container" height={124} /><Skeleton width="80%" /></div>}
          <div className="op-card"><Rows n={route === "overview" ? 8 : 7} cols="96px 1fr 120px 80px" /></div>
        </div>
        <div className="op-card op-stack"><Skeleton width="50%" /><Skeleton height={24} width="85%" /><SkeletonText lines={3} /><Skeleton shape="container" height={140} /><Skeleton shape="control" width="60%" /></div>
      </div>
    );
  }
  if (route === "incidents") {
    return (
      <div className="op-board">
        {[2, 2, 1, 3].map((n, c) => (
          <div key={c} className="op-stack"><Skeleton width="50%" />{Array.from({ length: n }, (_, i) => <Skeleton key={i} shape="container" height={150} />)}</div>
        ))}
      </div>
    );
  }
  if (route === "reports") {
    return (
      <div className="op-stack">
        <Skeleton shape="container" height={190} />
        <div className="op-reports">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} shape="container" height={120} />)}</div>
      </div>
    );
  }
  if (route === "settings") {
    return (
      <div className="op-settings">
        <div className="op-stack">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} width="70%" />)}</div>
        <div className="op-stack"><Skeleton shape="container" height={270} /><Skeleton shape="container" height={320} /></div>
      </div>
    );
  }
  return (
    <div className="op-stack">
      <div className="op-row">{[90, 90, 70, 60].map((w, i) => <Skeleton key={i} width={w} height={20} />)}</div>
      {route === "alerts" && <Skeleton shape="control" />}
      <div className="op-card"><Rows n={10} cols="96px 1fr 140px 90px" /></div>
    </div>
  );
}
