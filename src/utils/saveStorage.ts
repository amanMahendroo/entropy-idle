import type { GameState } from "../types/game";
import { createInitialGameState } from "./initialState";
import { decodeSave, deserializeSave, encodeSave } from "./saveCodec";

const SAVE_KEY = "ENTROPY_IDLE_SAVE_V1";

export type LoadGameResult =
	| { status: "new" | "loaded"; state: GameState }
	| { status: "invalid"; state: GameState; error: Error };

export const saveGame = (state: GameState): boolean => {
	try {
		localStorage.setItem(SAVE_KEY, encodeSave(state));
		return true;
	} catch (error) {
		console.error("Failed to save game state:", error);
		return false;
	}
};

export const loadGame = (): LoadGameResult => {
	try {
		const serializedState = localStorage.getItem(SAVE_KEY);
		if (!serializedState) {
			return { status: "new", state: createInitialGameState() };
		}

		const trimmed = serializedState.trim();
		const state = trimmed.startsWith("{")
			? deserializeSave(trimmed)
			: decodeSave(trimmed);
		return { status: "loaded", state };
	} catch (caughtError) {
		const error =
			caughtError instanceof Error
				? caughtError
				: new Error("The stored save could not be read.");
		console.error("Failed to load game state:", error);
		return { status: "invalid", state: createInitialGameState(), error };
	}
};

export const resetGame = (): GameState => {
	localStorage.removeItem(SAVE_KEY);
	return createInitialGameState();
};
