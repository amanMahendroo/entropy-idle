import type { Achievement, GameState } from "../types/game";

interface AchievementDefinition
	extends Omit<Achievement, "achieved" | "achieved_on"> {
	isUnlocked: (state: GameState) => boolean;
}

export const ACHIEVEMENT_DEFINITIONS: readonly AchievementDefinition[] = [
	{
		id: 1,
		title: "First steps!",
		description: "Bought the 1st Timeline",
		isUnlocked: (state) => (state.timelines[0]?.bought ?? 0) > 0,
	},
	{
		id: 2,
		title: "Quite the jump",
		description: "Reach 1e10 Entropy",
		isUnlocked: (state) => state.entropy.gte(1e10),
	},
	{
		id: 3,
		title: "Falling phase down",
		description: "Perform a phase reset",
		isUnlocked: (state) => state.phaseShift.bought > 0,
	},
	{
		id: 4,
		title: "Took you long enough",
		description: "Perform 5 phase resets",
		isUnlocked: (state) => state.phaseShift.bought >= 5,
	},
	{
		id: 6,
		title: "Cosmic caffeine",
		description: "Perform a temporal acceleration",
		isUnlocked: (state) => state.temporal.bought > 0,
	},
	{
		id: 7,
		title: "Into Infinity",
		description: "Reach Infinite entropy",
		isUnlocked: (state) => state.infinityReached,
	},
];

export const createInitialAchievements = (): Achievement[] =>
	ACHIEVEMENT_DEFINITIONS.map(({ id, title, description }) => ({
		id,
		title,
		description,
		achieved: false,
		achieved_on: -1,
	}));
