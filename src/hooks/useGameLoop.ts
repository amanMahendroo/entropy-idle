import { useCallback, useEffect, useRef, useState } from "react";
import type { NotationMode } from "../types/game";
import {
	buyTimelines,
	performPhaseReset,
	performSoftReset,
	performTemporalReset,
	processTick,
	updateAchievements,
} from "../utils/gameLogic";
import type { OfflineProgress } from "../utils/offlineProgress";
import { initializeGame } from "../utils/offlineProgress";
import { decodeSave, loadGame, resetGame, saveGame } from "../utils/save";
import type { GameNotification } from "./useNotificationQueue";
import { useNotificationQueue } from "./useNotificationQueue";

export const useGameLoop = () => {
	const [initial] = useState(() => {
		const loaded = loadGame();
		const initialized = initializeGame(loaded.state);
		const initialNotifications: GameNotification[] =
			initialized.newAchievements.map((achievement) => ({
				id: `achievement-${achievement.id}`,
				kind: "achievement",
				title: achievement.title,
				description: achievement.description,
			}));
		if (loaded.status === "invalid") {
			initialNotifications.unshift({
				id: "save-load-error",
				kind: "confirmation",
				title: "Save could not be loaded",
				description:
					"Your stored save was left untouched. Import a valid save or hard reset before continuing.",
			});
		}

		return {
			...initialized,
			initialNotifications,
			canSave: loaded.status !== "invalid",
		};
	});
	const [state, setState] = useState(initial.state);
	const [offlineProgress, setOfflineProgress] =
		useState<OfflineProgress | null>(initial.offlineProgress);
	const { notifications, notify, clear } = useNotificationQueue(
		state.achievements,
		offlineProgress !== null,
		initial.initialNotifications,
	);
	const stateRef = useRef(state);
	const canSaveRef = useRef(initial.canSave);

	useEffect(() => {
		stateRef.current = state;
	}, [state]);

	useEffect(() => {
		let animationFrameId: number;
		let lastTime = performance.now();

		const loop = (currentTime: number) => {
			const deltaTime = (currentTime - lastTime) / 1000;
			lastTime = currentTime;

			if (deltaTime > 0 && deltaTime < 1) {
				setState((previousState) =>
					updateAchievements(processTick(previousState, deltaTime)),
				);
			}

			animationFrameId = requestAnimationFrame(loop);
		};

		animationFrameId = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(animationFrameId);
	}, []);

	useEffect(() => {
		const saveIfAllowed = () => {
			if (canSaveRef.current) saveGame(stateRef.current);
		};
		const saveInterval = window.setInterval(saveIfAllowed, 5000);
		const saveBeforeExit = () => saveIfAllowed();
		window.addEventListener("beforeunload", saveBeforeExit);

		return () => {
			window.clearInterval(saveInterval);
			window.removeEventListener("beforeunload", saveBeforeExit);
		};
	}, []);

	const buy = useCallback((tier: number, amount: number) => {
		setState((previousState) => buyTimelines(previousState, tier, amount));
	}, []);

	const phaseReset = useCallback(() => {
		setState((previousState) => performPhaseReset(previousState));
	}, []);

	const temporalReset = useCallback(() => {
		setState((previousState) => performTemporalReset(previousState));
	}, []);

	const softReset = useCallback(() => {
		setState((previousState) => performSoftReset(previousState));
	}, []);

	const setNotation = useCallback((notation: NotationMode) => {
		setState((previousState) => ({ ...previousState, notation }));
	}, []);

	const reset = useCallback(() => {
		const resetState = resetGame();
		canSaveRef.current = true;
		clear(resetState.achievements);
		setState(resetState);
	}, [clear]);

	const importSave = useCallback(
		(encodedSave: string) => {
			const importedState = decodeSave(encodedSave);
			if (!saveGame(importedState)) {
				throw new Error(
					"The save was imported but could not be stored locally.",
				);
			}
			canSaveRef.current = true;
			clear(importedState.achievements);
			setState(importedState);
			setOfflineProgress(null);
		},
		[clear],
	);

	const dismissOfflineProgress = useCallback(() => {
		setOfflineProgress(null);
	}, []);

	return {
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
	};
};

export type {
	OfflineProgress,
	OfflineTickPlan,
} from "../utils/offlineProgress";
export { createOfflineTickPlan } from "../utils/offlineProgress";
export type { GameNotification } from "./useNotificationQueue";
