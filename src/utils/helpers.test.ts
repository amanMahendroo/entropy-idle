import { describe, expect, it } from "vitest";
import { notation } from "./helpers";

describe("notation", () => {
	it("preserves expected output around common notation thresholds", () => {
		expect(notation("1e6", 0)).toBe("1.00 M");
		expect(notation("1e6", 1)).toBe("1.00e6");
		expect(notation("1e6", 2)).toBe("1.00e6");
		expect(notation("1e6", 3)).toBe("1.00 Million");
	});
});
