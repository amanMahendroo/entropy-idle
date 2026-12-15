import { useState } from "react";
import { Popup } from "./Popup";

interface HardResetDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
}

export default function HardResetDialog({
	isOpen,
	onClose,
	onConfirm,
}: HardResetDialogProps) {
	const [error, setError] = useState("");

	const close = () => {
		setError("");
		onClose();
	};

	const confirm = () => {
		try {
			onConfirm();
			close();
		} catch (caughtError) {
			setError(
				caughtError instanceof Error
					? caughtError.message
					: "Could not reset the saved game.",
			);
		}
	};

	return (
		<Popup isOpen={isOpen} onClose={close} title="Hard reset?">
			<p>This will permanently erase all progress. This cannot be undone.</p>
			{error && (
				<p className="settings-error" role="alert">
					{error}
				</p>
			)}
			<div className="popup-actions">
				<button type="button" onClick={close}>
					Cancel
				</button>
				<button type="button" className="danger-button" onClick={confirm}>
					Erase all progress
				</button>
			</div>
		</Popup>
	);
}
