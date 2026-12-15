import Decimal from "break_infinity.js";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "../initialState";
import { buyTimelines } from "./economy";
import {
	INFINITY,
	performSoftReset,
	processTick,
	updateAchievements,
} from "./progression";

describe("achievement progression", () => {
	it("evaluates achievement conditions by ID instead of array position", () => {
		const state = createInitialGameState();
		state.temporal.bought = 1;

		const updated = updateAchievements(state, 123);

		expect(updated.achievements.find(({ id }) => id === 6)?.achieved).toBe(
			true,
		);
		expect(updated.achievements.find(({ id }) => id === 7)?.achieved).toBe(
			false,
		);
		expect(updated.achievementMultiplier).toBeCloseTo(1.1);
	});

	it("unlocks the Infinity achievement only after reaching Infinity", () => {
		const state = createInitialGameState();
		const updated = updateAchievements(
			{ ...state, infinityReached: true },
			456,
		);

		expect(updated.achievements.find(({ id }) => id === 7)).toMatchObject({
			achieved: true,
			achieved_on: 456,
		});
	});
});

describe("Infinity and soft reset", () => {
	it("ignores non-integer timeline tiers", () => {
		const state = createInitialGameState();

		expect(buyTimelines(state, 1.5, 1)).toBe(state);
	});

	it("caps entropy and stops future production at Infinity", () => {
		const state = createInitialGameState();
		const reached = processTick(
			{ ...state, entropy: INFINITY },
			1,
			state.runStart + 1000,
		);
		const stopped = processTick(reached, 1, state.runStart + 2000);

		expect(reached.entropy.eq(INFINITY)).toBe(true);
		expect(reached.infinityReached).toBe(true);
		expect(stopped).toBe(reached);
	});

	it("preserves meta-progress and play time through a soft reset", () => {
		const state = createInitialGameState();
		state.bestInfinityTime = 5000;
		state.infinityReached = true;
		state.temporal.bought = 2;
		state.phaseShift.bought = 3;
		state.timelines[0].amount = new Decimal(10);

		const reset = performSoftReset(state);

		expect(reset.entropy.eq(10)).toBe(true);
		expect(reset.timelines[0].amount.eq(0)).toBe(true);
		expect(reset.bestInfinityTime).toBe(5000);
		expect(reset.gameStart).toBe(state.gameStart);
		expect(reset.temporal.bought).toBe(2);
		expect(reset.phaseShift.bought).toBe(3);
		expect(reset.infinityReached).toBe(false);
	});
});
