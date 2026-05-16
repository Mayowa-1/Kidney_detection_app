import type { RiskCategory } from "../../types/prediction";
import { getRiskBadgeClass } from "../../utils/risk";

export function RiskBadge({ risk }: { risk: RiskCategory }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getRiskBadgeClass(
        risk,
      )}`}
    >
      {risk}
    </span>
  );
}
