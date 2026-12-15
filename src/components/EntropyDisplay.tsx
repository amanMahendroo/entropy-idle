import "../style/EntropyDisplay.css";
import type Decimal from "break_infinity.js";
import { LuSigma } from "react-icons/lu";
import type { GameState } from "../types/game";
import { notation } from "../utils/helpers";

interface EntropyDisplayProps {
	state: GameState;
	entropy: Decimal;
	rate: Decimal;
}

export default function EntropyDisplay({
	state,
	entropy,
	rate,
}: EntropyDisplayProps) {
	return (
		<div className="comp entropy-display">
			<h1>
				<LuSigma className="lucide" />{" "}
				<span className="entropy-value">
					{notation(entropy, state.notation)}
				</span>
			</h1>
			<div className="entropy-rate">+{notation(rate, state.notation)}/s</div>
		</div>
	);
}
