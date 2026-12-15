import Decimal from "break_infinity.js";
import "../style/TimelineList.css";
import type { GameState } from "../types/game";
import { getTemporalBase, getTimelineRate } from "../utils/gameLogic";
import TimelineRow from "./TimelineRow";

interface TimelineListProps {
	state: GameState;
	onBuy: (tier: number, amount: number) => void;
}

export default function TimelineList({ state, onBuy }: TimelineListProps) {
	return (
		<div>
			<div className="comp timeline-list">
				{state.timelines.map((timeline, i, timelineMeta) => {
					if (i > 0 && timelineMeta[i - 1].bought === 0) {
						return null;
					}
					return (
						<TimelineRow
							key={timeline.tier}
							state={state}
							timeline={timeline}
							rate={
								timelineMeta[i + 1]
									? getTimelineRate(
											timelineMeta[i + 1],
											getTemporalBase(state),
											state.phaseShift.bought,
										)
									: new Decimal(0)
							}
							onBuy={onBuy}
						/>
					);
				})}
			</div>
		</div>
	);
}
