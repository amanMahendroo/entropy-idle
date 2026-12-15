import Decimal from "break_infinity.js";
import { describe, expect, it } from "vitest";
import { createInitialGameState } from "./initialState";
import { decodeSave, deserializeSave, encodeSave } from "./saveCodec";

describe("save codec", () => {
	it("round-trips Decimal state and earned achievements through base64", () => {
		const state = createInitialGameState();
		state.entropy = new Decimal("1e120");
		state.timelines[0].amount = new Decimal("1e45");
		state.achievements[0].achieved = true;

		const decoded = decodeSave(encodeSave(state));

		expect(decoded.entropy.eq(state.entropy)).toBe(true);
		expect(decoded.timelines[0].amount.eq(state.timelines[0].amount)).toBe(
			true,
		);
		expect(decoded.achievements[0].achieved).toBe(true);
	});

	it("fills defaults when loading a legacy raw JSON save", () => {
		const state = deserializeSave(JSON.stringify({ entropy: "1e25" }));

		expect(state.entropy.eq("1e25")).toBe(true);
		expect(state.timelines).toHaveLength(8);
		expect(state.notation).toBe(1);
	});

	it("rejects invalid Decimal and out-of-range notation values", () => {
		expect(() => deserializeSave(JSON.stringify({ entropy: "NaN" }))).toThrow(
			"entropy must be a finite non-negative Decimal",
		);
		expect(() => deserializeSave(JSON.stringify({ notation: 4 }))).toThrow(
			"notation must be between 0 and 3",
		);
	});

	it("repairs the old temporal-to-Infinity achievement mapping", () => {
		const state = createInitialGameState();
		const legacyAchievements = state.achievements.map((achievement) => ({
			...achievement,
			achieved:
				achievement.id === 6 || achievement.id === 7
					? true
					: achievement.achieved,
		}));
		const migrated = deserializeSave(
			JSON.stringify({
				temporal: { ...state.temporal, bought: 1 },
				achievements: legacyAchievements,
				achievementMultiplier: 1.21,
			}),
		);

		expect(migrated.achievements.find(({ id }) => id === 6)?.achieved).toBe(
			true,
		);
		expect(migrated.achievements.find(({ id }) => id === 7)?.achieved).toBe(
			false,
		);
		expect(migrated.achievementMultiplier).toBeCloseTo(1.1);
	});

	it("preserves the Infinity achievement when a best time proves it was reached", () => {
		const state = createInitialGameState();
		const migrated = deserializeSave(
			JSON.stringify({
				bestInfinityTime: 5000,
				achievements: state.achievements.map((achievement) => ({
					...achievement,
					achieved: achievement.id === 7,
				})),
			}),
		);

		expect(migrated.achievements.find(({ id }) => id === 7)?.achieved).toBe(
			true,
		);
	});
});
