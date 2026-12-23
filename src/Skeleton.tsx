import "./skeleton.css";

export type SkeletonShape = "text" | "control" | "container" | "circle";

export interface SkeletonProps {
  /** Width in px or any CSS length. Defaults to 100%. */
  width?: number | string;
  /** Height in px or any CSS length. Text defaults to one line. */
  height?: number | string;
  /** Corner follows the role, like the real thing it stands in for. */
  shape?: SkeletonShape;
  className?: string;
}

/**
 * Placeholder shape while content loads. Decorative: the region that is loading
 * carries aria-busy and a visible or hidden "Loading" message, not each shape.
 */
export function Skeleton({ width = "100%", height, shape = "text", className }: SkeletonProps) {
  const style: React.CSSProperties = { width, height: height ?? (shape === "circle" ? width : undefined) };
  return <span aria-hidden="true" className={["fk-skeleton", `fk-skeleton--${shape}`, className].filter(Boolean).join(" ")} style={style} />;
}

/** A few lines of text, the last one shorter, the way a real paragraph ends. */
export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <span className="fk-skeleton-text" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} width={i === lines - 1 && lines > 1 ? "60%" : "100%"} />)}
    </span>
  );
}
