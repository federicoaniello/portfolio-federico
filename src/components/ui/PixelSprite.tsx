import type { ReactNode } from 'react';

type Props = {
  /** One string per pixel row. `.` or a space is transparent; any other character is a palette key. */
  rows: readonly string[];
  palette: Record<string, string>;
  /** Screen pixels per sprite pixel. */
  scale?: number;
  className?: string;
  /** Accessible name. Omit for purely decorative sprites. */
  label?: string;
};

/**
 * Draws pixel art as crisp SVG rectangles. Horizontal runs of the same colour are merged, so a
 * 16x18 character is a few dozen nodes rather than 288.
 */
export default function PixelSprite({ rows, palette, scale = 4, className, label }: Props) {
  const height = rows.length;
  const width = Math.max(...rows.map((r) => r.length));
  const rects: ReactNode[] = [];

  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = palette[ch];
      if (!fill) {
        x++;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) end++;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={end - x} height={1} fill={fill} />);
      x = end;
    }
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      {rects}
    </svg>
  );
}
