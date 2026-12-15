import type { GameState } from "../types/game";
import "../style/Achievements.css";

interface AchievementsProps {
	state: GameState;
}

export default function Achievements({ state }: AchievementsProps) {
	return (
		<>
			<div className="achievement-tip">
				Achievements track game progression. Each gives a permanent 1.1x to game
				speed <br />
				Current multiplier: x{state.achievementMultiplier.toFixed(2)}
			</div>
			<div className="achievement-container">
				{state.achievements.map((achievement) => {
					return (
						<div
							key={achievement.id}
							className={
								achievement.achieved
									? "achievement-box achieved"
									: "achievement-box"
							}
							title={achievement.description}
						>
							{achievement.title}
						</div>
					);
				})}
			</div>
		</>
	);
}
