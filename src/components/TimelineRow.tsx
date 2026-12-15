import type Decimal from "break_infinity.js";
import "../style/TimelineRow.css";
import type { GameState, Timeline } from "../types/game";
import {
	getTemporalBase,
	getTimelineCost,
	getTimelineMultiplier,
} from "../utils/gameLogic";
import { notation } from "../utils/helpers";
import BuyButton from "./BuyButton";

interface TimelineRowProps {
	state: GameState;
	timeline: Timeline;
	rate: Decimal;
	onBuy: (tier: number, amount: number) => void;
}

export default function TimelineRow({
	state,
	timeline,
	rate,
	onBuy,
}: TimelineRowProps) {
	const canAfford = Math.min(
		10 - (timeline.bought % 10),
		state.entropy.div(getTimelineCost(timeline)).floor().toNumber(),
	);

	return (
		<div key={timeline.tier} className="comp timeline-row">
			<div>
				<strong>Timeline {timeline.tier}</strong>
				<div className="timeline-amount">
					{notation(timeline.amount, state.notation)}
				</div>
				<div className="timeline-multiplier">
					x
					{notation(
						getTimelineMultiplier(
							timeline,
							getTemporalBase(state),
							state.phaseShift.bought,
						),
						state.notation,
					)}
				</div>
				<div className="timeline-rate">+{notation(rate, state.notation)}/s</div>
			</div>

			<BuyButton
				state={state}
				cost={getTimelineCost(timeline)}
				canAfford={canAfford}
				bought={timeline.bought % 10}
				onBuy={() => onBuy(timeline.tier, canAfford)}
			/>
		</div>
	);
}
