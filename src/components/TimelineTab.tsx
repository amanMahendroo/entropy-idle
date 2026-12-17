import PhaseReset from "../components/PhaseReset";
import ProgressBar from "../components/ProgressBar";
import TimelineList from "../components/TimelineList";
import type { GameState } from "../types/game";
import "../style/TimelineTab.css"

interface TimelineTabProps {
	state: GameState;
	onBuy: (tier: number, amount: number) => void;
	onPhaseReset: () => void;
	onTemporalReset: () => void;
}

export default function TimelineTab({
	state,
	onBuy,
	onPhaseReset,
	onTemporalReset,
}: TimelineTabProps) {
	return (
		<>
			<div className="menu-container">
				<TimelineList state={state} onBuy={onBuy} />
				<PhaseReset
					state={state}
					onPhaseReset={onPhaseReset}
					onTemporalReset={onTemporalReset}
				/>
			</div>
			<ProgressBar entropy={state.entropy} />
		</>
	);
}
