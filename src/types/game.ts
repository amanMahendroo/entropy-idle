import type Decimal from "break_infinity.js";

export type NotationMode = 0 | 1 | 2 | 3;

export interface Timeline {
	tier: number;
	amount: Decimal;
	bought: number;
	baseCost: Decimal;
	costMultiplier: number;
}

export interface PhaseShift {
	bought: number;
	baseCost: Decimal;
	costMultiplier: number;
}

export interface Temporal {
	bought: number;
	baseCost: Decimal;
	costMultiplier: number;
}

export interface Achievement {
	id: number;
	title: string;
	description: string;
	achieved: boolean;
	achieved_on: number;
}

export interface GameState {
	entropy: Decimal;
	maxEntropy: Decimal;
	timelines: Timeline[]; // Array of all 8 timelines
	phaseShift: PhaseShift; // Phase Shift upgrade
	temporal: Temporal; // Temporal Accelerator upgrade
	lastTick: number; // Timestamp for delta time calculation
	gameStart: number;
	runStart: number;
	bestInfinityTime: number | null;
	infinityReached: boolean;
	notation: NotationMode;
	achievements: Achievement[];
	achievementMultiplier: number;
}
