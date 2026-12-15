import Decimal from "break_infinity.js";
import type {
	Achievement,
	GameState,
	NotationMode,
	Timeline,
} from "../types/game";
import { INFINITY } from "./game/progression";
import { createInitialGameState, createInitialTimelines } from "./initialState";

type JsonRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is JsonRecord =>
	typeof value === "object" && value !== null && !Array.isArray(value);

const readRecord = (value: unknown, field: string): JsonRecord => {
	if (!isRecord(value)) throw new Error(`${field} must be an object`);
	return value;
};

const readOptionalRecord = (
	value: unknown,
	field: string,
): JsonRecord | undefined => {
	if (value === undefined) return undefined;
	return readRecord(value, field);
};

const readNumber = (
	value: unknown,
	fallback: number,
	field: string,
	minimum = Number.NEGATIVE_INFINITY,
): number => {
	if (value === undefined) return fallback;
	if (typeof value !== "number" || !Number.isFinite(value) || value < minimum) {
		throw new Error(`${field} must be a finite number >= ${minimum}`);
	}
	return value;
};

const readCount = (value: unknown, fallback: number, field: string): number => {
	const count = readNumber(value, fallback, field, 0);
	if (!Number.isInteger(count)) throw new Error(`${field} must be an integer`);
	return count;
};

const readBoolean = (
	value: unknown,
	fallback: boolean,
	field: string,
): boolean => {
	if (value === undefined) return fallback;
	if (typeof value !== "boolean") throw new Error(`${field} must be a boolean`);
	return value;
};

const readDecimal = (
	value: unknown,
	fallback: Decimal,
	field: string,
): Decimal => {
	if (value === undefined) return fallback;
	if (
		(typeof value !== "string" && typeof value !== "number") ||
		(typeof value === "string" && value.trim() === "")
	) {
		throw new Error(`${field} must be a decimal string or number`);
	}

	const decimal = new Decimal(value);
	if (
		!Number.isFinite(decimal.mantissa) ||
		!Number.isFinite(decimal.exponent) ||
		decimal.lt(0)
	) {
		throw new Error(`${field} must be a finite non-negative Decimal`);
	}
	return decimal;
};

const readPositiveNumber = (
	value: unknown,
	fallback: number,
	field: string,
): number => {
	const number = readNumber(value, fallback, field, Number.MIN_VALUE);
	return number;
};

const readPositiveDecimal = (
	value: unknown,
	fallback: Decimal,
	field: string,
): Decimal => {
	const decimal = readDecimal(value, fallback, field);
	if (!decimal.gt(0)) throw new Error(`${field} must be positive`);
	return decimal;
};

const readNotation = (value: unknown, fallback: NotationMode): NotationMode => {
	const notation = readCount(value, fallback, "notation");
	if (notation > 3) throw new Error("notation must be between 0 and 3");
	return notation as NotationMode;
};

const readTimeline = (
	value: unknown,
	fallback: Timeline,
	index: number,
): Timeline => {
	const saved =
		value === undefined ? {} : readRecord(value, `timelines[${index}]`);
	return {
		tier: index + 1,
		amount: readDecimal(
			saved.amount,
			fallback.amount,
			`timelines[${index}].amount`,
		),
		bought: readCount(
			saved.bought,
			fallback.bought,
			`timelines[${index}].bought`,
		),
		baseCost: readPositiveDecimal(
			saved.baseCost,
			fallback.baseCost,
			`timelines[${index}].baseCost`,
		),
		costMultiplier: readPositiveNumber(
			saved.costMultiplier,
			fallback.costMultiplier,
			`timelines[${index}].costMultiplier`,
		),
	};
};

const readAchievements = (
	value: unknown,
	defaults: Achievement[],
): Achievement[] => {
	if (value === undefined) return defaults;
	if (!Array.isArray(value)) throw new Error("achievements must be an array");

	const savedById = new Map<number, JsonRecord>();
	for (const [index, item] of value.entries()) {
		const saved = readRecord(item, `achievements[${index}]`);
		const id = readCount(saved.id, -1, `achievements[${index}].id`);
		if (id < 1) throw new Error(`achievements[${index}].id must be positive`);
		if (saved.achieved !== undefined && typeof saved.achieved !== "boolean") {
			throw new Error(`achievements[${index}].achieved must be a boolean`);
		}
		if (saved.achieved_on !== undefined) {
			readNumber(
				saved.achieved_on,
				-1,
				`achievements[${index}].achieved_on`,
				-1,
			);
		}
		savedById.set(id, saved);
	}

	return defaults.map((achievement) => {
		const saved = savedById.get(achievement.id);
		if (!saved) return achievement;
		return {
			...achievement,
			achieved: readBoolean(
				saved.achieved,
				achievement.achieved,
				`achievements[${achievement.id}].achieved`,
			),
			achieved_on: readNumber(
				saved.achieved_on,
				achievement.achieved_on,
				`achievements[${achievement.id}].achieved_on`,
				-1,
			),
		};
	});
};

export const deserializeSave = (serializedState: string): GameState => {
	const parsed: unknown = JSON.parse(serializedState);
	const saved = readRecord(parsed, "Save data");
	const initialState = createInitialGameState();

	if (saved.timelines !== undefined && !Array.isArray(saved.timelines)) {
		throw new Error("timelines must be an array");
	}
	const savedTimelines = saved.timelines as unknown[] | undefined;
	const timelines = createInitialTimelines().map((timeline, index) =>
		readTimeline(savedTimelines?.[index], timeline, index),
	);

	const entropy = readDecimal(
		saved.entropy,
		initialState.entropy,
		"entropy",
	).min(INFINITY);
	const maxEntropy = readDecimal(
		saved.maxEntropy,
		initialState.maxEntropy,
		"maxEntropy",
	)
		.max(entropy)
		.min(INFINITY);

	const gameStart = readNumber(
		saved.gameStart,
		initialState.gameStart,
		"gameStart",
		0,
	);
	const runStart = readNumber(saved.runStart, gameStart, "runStart", 0);
	const savedBestTime = saved.bestInfinityTime;
	const bestInfinityTime =
		savedBestTime === undefined || savedBestTime === null
			? null
			: readNumber(savedBestTime, 0, "bestInfinityTime", 0);
	const infinityReached =
		readBoolean(
			saved.infinityReached,
			initialState.infinityReached,
			"infinityReached",
		) || entropy.gte(INFINITY);
	const achievements = readAchievements(
		saved.achievements,
		initialState.achievements,
	);
	const hasReachedInfinity = infinityReached || bestInfinityTime !== null;
	const staleInfinityAchievement =
		!hasReachedInfinity &&
		achievements.find((achievement) => achievement.id === 7)?.achieved === true;
	if (staleInfinityAchievement) {
		const infinityAchievement = achievements.find(
			(achievement) => achievement.id === 7,
		);
		if (infinityAchievement) {
			infinityAchievement.achieved = false;
			infinityAchievement.achieved_on = -1;
		}
	}
	const achievementMultiplier = readNumber(
		saved.achievementMultiplier,
		initialState.achievementMultiplier,
		"achievementMultiplier",
		1,
	);

	const savedPhaseShift = readOptionalRecord(saved.phaseShift, "phaseShift");
	const savedTemporal = readOptionalRecord(saved.temporal, "temporal");

	return {
		entropy,
		maxEntropy,
		timelines,
		phaseShift: {
			bought: readCount(
				savedPhaseShift?.bought,
				initialState.phaseShift.bought,
				"phaseShift.bought",
			),
			baseCost: readPositiveDecimal(
				savedPhaseShift?.baseCost,
				initialState.phaseShift.baseCost,
				"phaseShift.baseCost",
			),
			costMultiplier: readPositiveNumber(
				savedPhaseShift?.costMultiplier,
				initialState.phaseShift.costMultiplier,
				"phaseShift.costMultiplier",
			),
		},
		temporal: {
			bought: readCount(
				savedTemporal?.bought,
				initialState.temporal.bought,
				"temporal.bought",
			),
			baseCost: readPositiveDecimal(
				savedTemporal?.baseCost,
				initialState.temporal.baseCost,
				"temporal.baseCost",
			),
			costMultiplier: readPositiveNumber(
				savedTemporal?.costMultiplier,
				initialState.temporal.costMultiplier,
				"temporal.costMultiplier",
			),
		},
		lastTick: readNumber(saved.lastTick, initialState.lastTick, "lastTick", 0),
		gameStart,
		runStart,
		bestInfinityTime:
			bestInfinityTime ??
			(infinityReached ? Math.max(0, Date.now() - runStart) : null),
		infinityReached,
		notation: readNotation(saved.notation, initialState.notation),
		achievements,
		achievementMultiplier: staleInfinityAchievement
			? Math.max(1, achievementMultiplier / 1.1)
			: achievementMultiplier,
	};
};

export const encodeSave = (state: GameState): string => {
	const bytes = new TextEncoder().encode(JSON.stringify(state));
	let binary = "";
	for (const byte of bytes) {
		binary += String.fromCharCode(byte);
	}
	return btoa(binary);
};

export const decodeSave = (encodedSave: string): GameState => {
	const binary = atob(encodedSave.trim());
	const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
	return deserializeSave(new TextDecoder().decode(bytes));
};
