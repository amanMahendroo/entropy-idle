import "../style/BuyButton.css";
import type Decimal from "break_infinity.js";
import { LuSigma } from "react-icons/lu";
import type { GameState } from "../types/game";
import { notation } from "../utils/helpers";

interface BuyButtonProps {
	state: GameState;
	cost: Decimal;
	canAfford: number;
	bought: number;
	onBuy: () => void;
}

export default function BuyButton({
	state,
	cost,
	canAfford,
	bought,
	onBuy,
}: BuyButtonProps) {
	return (
		<button
			type="button"
			className="comp buy-button"
			onClick={onBuy}
			disabled={canAfford === 0}
		>
			Buy {canAfford} <br />
			<LuSigma className="lucide" />
			{notation(cost, state.notation)}
			<div
				className="overlay bought-overlay"
				style={{ width: bought * 20 }}
			></div>
			<div
				className="overlay canbuy-overlay"
				style={{ width: (bought + canAfford) * 20 }}
			></div>
		</button>
	);
}
