import Decimal from "break_infinity.js";
import type { GameState, Timeline } from "../../types/game";

export const getTimelineCost = (timeline: Timeline): Decimal =>
	timeline.baseCost.mul(
		new Decimal(timeline.costMultiplier).pow(Math.floor(timeline.bought / 10)),
	);

export const getTimelineMultiplier = (
	timeline: Timeline,
	temporalBase: number,
	phaseShift: number,
): Decimal =>
	new Decimal(temporalBase).pow(
		new Decimal(Math.floor(timeline.bought / 10) + phaseShift),
	);

export const getTimelineRate = (
	timeline: Timeline,
	temporalBase: number,
	phaseShift: number,
): Decimal =>
	timeline.amount.mul(
		getTimelineMultiplier(timeline, temporalBase, phaseShift),
	);

export const getPhaseShiftCost = (state: GameState): Decimal =>
	state.phaseShift.baseCost.mul(
		new Decimal(state.phaseShift.costMultiplier).pow(state.phaseShift.bought),
	);

export const getTemporalCost = (state: GameState): Decimal =>
	state.temporal.baseCost.mul(
		new Decimal(state.temporal.costMultiplier).pow(state.temporal.bought),
	);

export const getTemporalBase = (state: GameState): number =>
	2 + state.temporal.bought * 0.5;

export const buyTimelines = (
	state: GameState,
	tier: number,
	amount: number,
): GameState => {
	const timelineIndex = tier - 1;
	if (
		!Number.isInteger(tier) ||
		!Number.isInteger(amount) ||
		amount <= 0 ||
		timelineIndex < 0 ||
		timelineIndex >= state.timelines.length
	) {
		return state;
	}

	const timeline = state.timelines[timelineIndex];
	let totalCost = new Decimal(0);
	for (let i = 0; i < amount; i++) {
		const bought = timeline.bought + i;
		totalCost = totalCost.add(
			timeline.baseCost.mul(
				new Decimal(timeline.costMultiplier).pow(Math.floor(bought / 10)),
			),
		);
	}

	if (state.entropy.lt(totalCost)) return state;

	const updatedTimelines = [...state.timelines];
	updatedTimelines[timelineIndex] = {
		...timeline,
		bought: timeline.bought + amount,
		amount: timeline.amount.plus(new Decimal(amount)),
	};

	return {
		...state,
		entropy: state.entropy.sub(totalCost),
		timelines: updatedTimelines,
	};
};
