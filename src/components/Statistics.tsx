import { useEffect, useState } from "react";
import type { GameState } from "../types/game";
import "../style/Statistics.css";
import { notation } from "../utils/helpers";

interface StatisticsProps {
	state: GameState;
}

export default function Statistics({ state }: StatisticsProps) {
	const [now, setNow] = useState(state.gameStart);

	useEffect(() => {
		const updateTime = () => setNow(Date.now());
		updateTime();
		const interval = window.setInterval(updateTime, 1000);
		return () => window.clearInterval(interval);
	}, []);

	const formatDuration = (ms: number): string => {
		const sec = Math.max(0, ms) / 1000;
		const hrs = Math.floor(sec / 3600);
		const mins = Math.floor((sec % 3600) / 60);
		const secs = (sec % 60).toFixed(3).padStart(6, "0");

		return [hrs, mins]
			.map((unit) => String(unit).padStart(2, "0"))
			.concat(secs)
			.join(":");
	};

	return (
		<div className="stats-block">
			<div className="stats-item">
				Total Entropy produced: {notation(state.maxEntropy, state.notation)}
			</div>
			<div className="stats-item">
				Time played: {formatDuration(now - state.gameStart)}
			</div>
			<div className="stats-item">
				Best time to infinity:{" "}
				{state.bestInfinityTime === null
					? "Not reached infinity yet"
					: formatDuration(state.bestInfinityTime)}
			</div>
		</div>
	);
}
