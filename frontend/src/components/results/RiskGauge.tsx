import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from "recharts";

import type { RiskCategory } from "../../types/prediction";
import { formatProbability } from "../../utils/risk";

const riskColors: Record<RiskCategory, string> = {
  Low: "#16a67d",
  Medium: "#d97706",
  High: "#e86f51",
};

export function RiskGauge({
  probability,
  risk,
}: {
  probability: number;
  risk: RiskCategory;
}) {
  const percentage = Math.round(probability * 100);
  const data = [{ name: "risk", value: percentage, fill: riskColors[risk] }];

  return (
    <div className="relative h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="68%"
          innerRadius="72%"
          outerRadius="100%"
          barSize={18}
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar
            dataKey="value"
            background={{ fill: "#E5E7EB" }}
            cornerRadius={16}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 bottom-7 text-center">
        <p className="text-4xl font-semibold text-ink">
          {formatProbability(probability)}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-500">CKD probability</p>
      </div>
    </div>
  );
}
