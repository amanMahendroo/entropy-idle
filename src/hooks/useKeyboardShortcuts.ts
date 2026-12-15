import { useEffect, useRef } from "react";
import type { Timeline } from "../types/game";

export const useKeyboardShortcuts = (
	timelines: Timeline[],
	buy: (tier: number, amount: number) => void,
): void => {
	const timelinesRef = useRef(timelines);

	useEffect(() => {
		timelinesRef.current = timelines;
	}, [timelines]);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const target = event.target;
			if (
				target instanceof HTMLElement &&
				(target.isContentEditable ||
					["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
			) {
				return;
			}

			if (event.key.toLowerCase() !== "m") return;
			timelinesRef.current.forEach((timeline, index) => {
				buy(index + 1, 10 - (timeline.bought % 10));
			});
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [buy]);
};
