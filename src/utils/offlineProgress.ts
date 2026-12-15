import type Decimal from "break_infinity.js";
import type { GameState } from "../types/game";
import { processTick, updateAchievements } from "./gameLogic";

const OFFLINE_TIME_LIMIT_SECONDS = 24 * 60 * 60;
const MAX_OFFLINE_TICKS = 1000;
const MIN_TICK_SECONDS = 1 / 60;

export interface OfflineProgress {
	elapsedSeconds: number;
	entropyGained: Decimal;
}

export interface OfflineTickPlan {
	elapsedSeconds: number;
	tickCount: number;
	deltaTime: number;
}

export interface InitializedGame {
	state: GameState;
	offlineProgress: OfflineProgress | null;
	newAchievements: Pick<
		GameState["achievements"][number],
		"id" | "title" | "description"
	>[];
}

export const createOfflineTickPlan = (
	elapsedSeconds: number,
): OfflineTickPlan | null => {
	if (!Number.isFinite(elapsedSeconds)) return null;
	const simulatedSeconds = Math.min(
		Math.max(0, elapsedSeconds),
		OFFLINE_TIME_LIMIT_SECONDS,
	);
	if (simulatedSeconds <= 1) return null;

	const tickCount = Math.min(
		MAX_OFFLINE_TICKS,
		Math.max(1, Math.floor(simulatedSeconds / MIN_TICK_SECONDS)),
	);
	return {
		elapsedSeconds: simulatedSeconds,
		tickCount,
		deltaTime: simulatedSeconds / tickCount,
	};
};

export const initializeGame = (
	savedState: GameState,
	now = Date.now(),
): InitializedGame => {
	const previouslyAchieved = new Set(
		savedState.achievements
			.filter((achievement) => achievement.achieved)
			.map((achievement) => achievement.id),
	);
	const elapsedSeconds = Math.max(0, (now - savedState.lastTick) / 1000);
	const offlineTickPlan = createOfflineTickPlan(elapsedSeconds);
	let state = savedState;
	let offlineProgress: OfflineProgress | null = null;

	if (offlineTickPlan && !savedState.infinityReached) {
		for (let tick = 0; tick < offlineTickPlan.tickCount; tick++) {
			const tickTime =
				savedState.lastTick + (tick + 1) * offlineTickPlan.deltaTime * 1000;
			state = updateAchievements(
				processTick(state, offlineTickPlan.deltaTime, tickTime),
				tickTime,
			);
			if (state.infinityReached) break;
		}

		offlineProgress = {
			elapsedSeconds: offlineTickPlan.elapsedSeconds,
			entropyGained: state.entropy.sub(savedState.entropy),
		};
	}

	state = updateAchievements(state, now);
	state = { ...state, lastTick: now };

	return {
		state,
		offlineProgress,
		newAchievements: state.achievements
			.filter(
				(achievement) =>
					achievement.achieved && !previouslyAchieved.has(achievement.id),
			)
			.map(({ id, title, description }) => ({ id, title, description })),
	};
};
