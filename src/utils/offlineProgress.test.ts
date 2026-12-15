import { describe, expect, it } from "vitest";
import { createOfflineTickPlan } from "./offlineProgress";

describe("createOfflineTickPlan", () => {
	it("respects the one-second threshold and minimum tick duration", () => {
		expect(createOfflineTickPlan(1)).toBeNull();

		const plan = createOfflineTickPlan(1.1);

		expect(plan).not.toBeNull();
		expect(plan?.tickCount).toBeLessThanOrEqual(1000);
		expect(plan?.deltaTime).toBeGreaterThanOrEqual(1 / 60);
	});

	it("caps simulated time and tick count", () => {
		const plan = createOfflineTickPlan(48 * 60 * 60);

		expect(plan).toMatchObject({
			elapsedSeconds: 24 * 60 * 60,
			tickCount: 1000,
		});
		expect(plan?.deltaTime).toBe(86.4);
	});

	it("rejects non-finite elapsed time", () => {
		expect(createOfflineTickPlan(Number.POSITIVE_INFINITY)).toBeNull();
	});
});
