import Decimal from "break_infinity.js";
import type { GameState, Timeline } from "../types/game";
import { createInitialAchievements } from "./achievements";

// Base costs for Tiers 1 through 8
const BASE_COSTS = [10, 100, 1e3, 1e5, 1e8, 1e10, 1e12, 1e15];
const MULTIPLIER = [1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];

export const createInitialTimelines = (): Timeline[] => {
	return BASE_COSTS.map((cost, index) => ({
		tier: index + 1,
		amount: new Decimal(0),
		bought: 0,
		baseCost: new Decimal(cost),
		costMultiplier: MULTIPLIER[index], // Standard incremental cost scaling
	}));
};

export const createInitialGameState = (): GameState => {
	const now = Date.now();
	return {
		entropy: new Decimal(10),
		maxEntropy: new Decimal(10),
		timelines: createInitialTimelines(),
		phaseShift: {
			bought: 0,
			baseCost: new Decimal("1e40"),
			costMultiplier: 1e15,
		},
		temporal: {
			bought: 0,
			baseCost: new Decimal("1e80"),
			costMultiplier: 1e80,
		},
		lastTick: now,
		gameStart: now,
		runStart: now,
		bestInfinityTime: null,
		infinityReached: false,
		notation: 1,
		achievements: createInitialAchievements(),
		achievementMultiplier: 1,
	};
};
