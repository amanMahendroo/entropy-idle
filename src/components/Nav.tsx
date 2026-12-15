import { TABS, type TabIndex } from "../constants/game";
import "../style/Nav.css";

interface NavProps {
	currentTab: TabIndex;
	onSelectTab: (tab: TabIndex) => void;
}

export default function Nav({ currentTab, onSelectTab }: NavProps) {
	return (
		<div className="nav-container">
			{TABS.map((value, i) => {
				return (
					<button
						key={value}
						type="button"
						className={
							currentTab === i ? "nav-button active-button" : "nav-button"
						}
						onClick={() => onSelectTab(i as TabIndex)}
					>
						{value}
					</button>
				);
			})}
		</div>
	);
}
