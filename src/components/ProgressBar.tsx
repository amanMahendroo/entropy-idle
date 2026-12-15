import type Decimal from "break_infinity.js";
import { LuInfinity } from "react-icons/lu";
import "../style/ProgressBar.css";

export default function ProgressBar({ entropy }: { entropy: Decimal }) {
	const percentage = (): number => {
		return Math.min(
			100,
			Math.max(0, (entropy.add(1).log10() / Math.log10(1.79e308)) * 100),
		);
	};

	return (
		<div className="comp progress-bar">
			<div className="progress-bar-background">
				<div
					className="progress-bar-fill"
					style={{ width: `${percentage()}%` }}
				></div>
			</div>
			<div className="progress-bar-text">
				{percentage().toFixed(2)}% to <LuInfinity className="lucide" />
			</div>
		</div>
	);
}
