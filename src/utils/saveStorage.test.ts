import { afterEach, describe, expect, it, vi } from "vitest";
import { loadGame } from "./saveStorage";

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("loadGame", () => {
	it("leaves an invalid stored save untouched and reports the failure", () => {
		const corruptedSave = JSON.stringify({ entropy: "NaN" });
		const storage: Storage = {
			get length() {
				return 1;
			},
			clear: vi.fn(),
			getItem: vi.fn(() => corruptedSave),
			key: vi.fn(() => "ENTROPY_IDLE_SAVE_V1"),
			removeItem: vi.fn(),
			setItem: vi.fn(),
		};
		vi.stubGlobal("localStorage", storage);
		vi.spyOn(console, "error").mockImplementation(() => {});

		const result = loadGame();

		expect(result.status).toBe("invalid");
		expect(storage.setItem).not.toHaveBeenCalled();
		expect(storage.removeItem).not.toHaveBeenCalled();
		expect(storage.getItem).toHaveReturnedWith(corruptedSave);
	});
});
