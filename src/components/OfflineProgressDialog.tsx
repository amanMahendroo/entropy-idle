import Decimal from "break_infinity.js";
import type { NotationMode } from "../types/game";
import { notation } from "../utils/helpers";
import type { OfflineProgress } from "../utils/offlineProgress";
import { Popup } from "./Popup";

interface OfflineProgressDialogProps {
	progress: OfflineProgress | null;
	notationMode: NotationMode;
	onClose: () => void;
}

const formatElapsed = (seconds: number): string => {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const remainingSeconds = (seconds % 60).toFixed(1);
	return `${hours}h ${minutes}m ${remainingSeconds}s`;
};

export default function OfflineProgressDialog({
	progress,
	notationMode,
	onClose,
}: OfflineProgressDialogProps) {
	return (
		<Popup
			isOpen={progress !== null}
			onClose={onClose}
			title="While you were away"
		>
			<p>You were away for {formatElapsed(progress?.elapsedSeconds ?? 0)}.</p>
			<p>
				You gained{" "}
				{notation(progress?.entropyGained ?? new Decimal(0), notationMode)}{" "}
				Entropy.
			</p>
		</Popup>
	);
}
