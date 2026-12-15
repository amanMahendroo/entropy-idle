import Decimal from "break_infinity.js";
import type { GameState, Timeline } from "../../types/game";
import { ACHIEVEMENT_DEFINITIONS } from "../achievements";
import {
	getPhaseShiftCost,
	getTemporalBase,
	getTemporalCost,
	getTimelineRate,
} from "./economy";

export const INFINITY = new Decimal(Number.MAX_VALUE);
const achievementsById = new Map(
	ACHIEVEMENT_DEFINITIONS.map((definition) => [definition.id, definition]),
);

const resetTimelines = (timelines: Timeline[]): Timeline[] =>
	timelines.map((timeline) => ({
		...timeline,
		amount: new Decimal(0),
		bought: 0,
	}));

export const processTick = (
	state: GameState,
	deltaTime: number,
	tickTime = Date.now(),
): GameState => {
	if (!Number.isFinite(deltaTime) || deltaTime <= 0) return state;
	if (state.infinityReached) return state;

	if (state.entropy.gte(INFINITY)) {
		const runTime = Math.max(0, tickTime - state.runStart);
		return {
			...state,
			entropy: INFINITY,
			bestInfinityTime:
				state.bestInfinityTime === null
					? runTime
					: Math.min(state.bestInfinityTime, runTime),
			infinityReached: true,
			lastTick: tickTime,
		};
	}

	const updatedTimelines = [...state.timelines];
	let generatedEntropy = new Decimal(0);
	const temporalBase = getTemporalBase(state);

	for (let i = updatedTimelines.length - 1; i >= 0; i--) {
		const timeline = updatedTimelines[i];
		const production = getTimelineRate(
			timeline,
			temporalBase,
			state.phaseShift.bought,
		)
			.mul(new Decimal(deltaTime))
			.mul(new Decimal(state.achievementMultiplier));

		if (i === 0) {
			generatedEntropy = generatedEntropy.plus(production);
		} else {
			updatedTimelines[i - 1] = {
				...updatedTimelines[i - 1],
				amount: updatedTimelines[i - 1].amount.plus(production),
			};
		}
	}

	const uncappedEntropy = state.entropy.add(generatedEntropy);
	const infinityReached = uncappedEntropy.gte(INFINITY);
	const bestTime = infinityReached
		? Math.max(0, tickTime - state.runStart)
		: null;

	return {
		...state,
		entropy: uncappedEntropy.min(INFINITY),
		maxEntropy: state.maxEntropy.add(generatedEntropy).min(INFINITY),
		infinityReached,
		bestInfinityTime:
			bestTime === null
				? state.bestInfinityTime
				: state.bestInfinityTime === null
					? bestTime
					: Math.min(state.bestInfinityTime, bestTime),
		timelines: updatedTimelines,
		lastTick: tickTime,
	};
};

export const performPhaseReset = (state: GameState): GameState => {
	if (state.entropy.lt(getPhaseShiftCost(state))) return state;
	return {
		...state,
		entropy: new Decimal(10),
		timelines: resetTimelines(state.timelines),
		phaseShift: { ...state.phaseShift, bought: state.phaseShift.bought + 1 },
	};
};

export const performTemporalReset = (state: GameState): GameState => {
	if (state.entropy.lt(getTemporalCost(state))) return state;
	return {
		...state,
		entropy: new Decimal(10),
		timelines: resetTimelines(state.timelines),
		phaseShift: { ...state.phaseShift, bought: 0 },
		temporal: { ...state.temporal, bought: state.temporal.bought + 1 },
	};
};

export const performSoftReset = (state: GameState): GameState => {
	if (state.bestInfinityTime === null && !state.infinityReached) return state;

	const now = Date.now();
	return {
		...state,
		entropy: new Decimal(10),
		timelines: resetTimelines(state.timelines),
		infinityReached: false,
		lastTick: now,
		runStart: now,
	};
};

export const updateAchievements = (
	state: GameState,
	achievedOn = Date.now(),
): GameState => {
	let changed = false;
	let achievementMultiplier = state.achievementMultiplier;
	const achievements = state.achievements.map((achievement) => {
		const definition = achievementsById.get(achievement.id);
		if (!achievement.achieved && definition?.isUnlocked(state)) {
			changed = true;
			achievementMultiplier *= 1.1;
			return { ...achievement, achieved: true, achieved_on: achievedOn };
		}
		return achievement;
	});

	return changed ? { ...state, achievements, achievementMultiplier } : state;
};
