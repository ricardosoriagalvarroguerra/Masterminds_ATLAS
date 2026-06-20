// ChartRenderer — dispatch: the D3 canvas for chart types, the React table for
// "Tabla".

import type { ChartProps } from "./ChartCanvas";
import { ChartCanvas } from "./ChartCanvas";
import { PivotTable } from "./PivotTable";

export function ChartRenderer(props: ChartProps) {
  if (props.spec.type === "table") return <PivotTable {...props} />;
  return <ChartCanvas {...props} />;
}
