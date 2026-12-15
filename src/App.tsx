import "./App.css";
import Decimal from "break_infinity.js";
import { useCallback, useState } from "react";
import Achievements from "./components/Achievements";
import EntropyDisplay from "./components/EntropyDisplay";
import Nav from "./components/Nav";
import OfflineProgressDialog from "./components/OfflineProgressDialog";
import Settings from "./components/Settings";
import Statistics from "./components/Statistics";
import TimelineTab from "./components/TimelineTab";
import type { TabIndex } from "./constants/game";
import { useGameLoop } from "./hooks/useGameLoop";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { getTemporalBase, getTimelineRate } from "./utils/gameLogic";
import { encodeSave } from "./utils/save";
import "./style/Notifications.css";

function App() {
	const {
		state,
		buy,
		phaseReset,
		temporalReset,
		softReset,
		setNotation,
		reset,
		importSave,
		offlineProgress,
		dismissOfflineProgress,
		notifications,
		notify,
	} = useGameLoop();

	const [tab, setTab] = useState<TabIndex>(0);

	const exportSave = useCallback(async () => {
		if (!navigator.clipboard?.writeText) {
			throw new Error("Clipboard access is unavailable in this browser.");
		}
		await navigator.clipboard.writeText(encodeSave(state));
		notify("Save copied", "Your save has been copied to the clipboard.");
	}, [notify, state]);

	const selectTab = useCallback((tab: TabIndex) => {
		setTab(() => tab);
	}, []);

	useKeyboardShortcuts(state.timelines, buy);

	return (
		<>
			<EntropyDisplay
				state={state}
				entropy={state.entropy}
				rate={
					state.infinityReached
						? new Decimal(0)
						: getTimelineRate(
								state.timelines[0],
								getTemporalBase(state),
								state.phaseShift.bought,
							)
				}
			/>
			<Nav currentTab={tab} onSelectTab={selectTab}></Nav>
			<div className="tab-display comp">
				{tab === 0 && (
					<TimelineTab
						state={state}
						onBuy={buy}
						onPhaseReset={phaseReset}
						onTemporalReset={temporalReset}
					/>
				)}
				{tab === 1 && <Achievements state={state} />}
				{tab === 2 && <Statistics state={state} />}
				{tab === 3 && (
					<Settings
						state={state}
						onNotationChange={setNotation}
						onReset={reset}
						onImportSave={importSave}
						onExportSave={exportSave}
						onSoftReset={softReset}
					/>
				)}
			</div>
			<OfflineProgressDialog
				progress={offlineProgress}
				notationMode={state.notation}
				onClose={dismissOfflineProgress}
			/>
			<div className="achievement-notifications" aria-live="polite">
				{notifications.map((notification) => (
					<div className="achievement-notification" key={notification.id}>
						<strong>
							{notification.kind === "achievement"
								? `Achievement unlocked: ${notification.title}`
								: notification.title}
						</strong>
						<span>{notification.description}</span>
					</div>
				))}
			</div>
		</>
	);
}

export default App;
