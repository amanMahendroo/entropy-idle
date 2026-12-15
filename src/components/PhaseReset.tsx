import "../style/PhaseReset.css";
import "../App.css";
import type { GameState } from "../types/game";
import { getPhaseShiftCost, getTemporalCost } from "../utils/gameLogic";
import { notation } from "../utils/helpers";

interface PhaseResetProps {
	state: GameState;
	onPhaseReset: () => void;
	onTemporalReset: () => void;
}

export default function PhaseReset({
	state,
	onPhaseReset,
	onTemporalReset,
}: PhaseResetProps) {
	return (
		<>
			{(state.timelines[7].bought > 0 || state.phaseShift.bought > 0) && (
				<button
					type="button"
					className="comp debug phase-reset-button"
					onClick={onPhaseReset}
					disabled={state.entropy.lt(getPhaseShiftCost(state))}
				>
					<div className="phase-reset-title">
						Phase Reset ({state.phaseShift.bought})
					</div>
					<div className="phase-reset-info">
						<div className="phase-reset-description">
							Reset progress but all timelines get a{" "}
							{notation(2 ** (state.phaseShift.bought + 1), state.notation)}x
							base multiplier
						</div>
						<div className="phase-reset-cost">
							Next Phase Reset Cost:{" "}
							{notation(getPhaseShiftCost(state), state.notation)} Entropy
						</div>
					</div>
				</button>
			)}
			{(state.phaseShift.bought > 0 || state.temporal.bought > 0) && (
				<button
					type="button"
					className="comp debug phase-reset-button"
					onClick={onTemporalReset}
					disabled={state.entropy.lt(getTemporalCost(state))}
				>
					<div className="phase-reset-title">
						Temporal Accelerator ({state.temporal.bought})
					</div>
					<div className="phase-reset-info">
						<div className="phase-reset-description">
							Reset progress but buying 10 timelines yields a{" "}
							{(2.5 + state.temporal.bought * 0.5).toFixed(2)}x multiplier
						</div>
						<div className="phase-reset-cost">
							Next Phase Reset Cost:{" "}
							{notation(getTemporalCost(state), state.notation)} Entropy
						</div>
					</div>
				</button>
			)}
		</>
	);
}
