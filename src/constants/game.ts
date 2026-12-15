import type { NotationMode } from "../types/game";

export const TABS = [
	"Timelines",
	"Achievements",
	"Statistics",
	"Settings",
] as const;
export type TabIndex = 0 | 1 | 2 | 3;

export const NOTATIONS = [
	"Standard",
	"Scientific",
	"Engineering",
	"Numeric",
] as const;

export const NOTATION_OPTIONS: ReadonlyArray<{
	value: NotationMode;
	label: string;
}> = [
	{ value: 0, label: NOTATIONS[0] },
	{ value: 1, label: NOTATIONS[1] },
	{ value: 2, label: NOTATIONS[2] },
	{ value: 3, label: NOTATIONS[3] },
];
