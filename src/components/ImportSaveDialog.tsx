import { useState } from "react";
import { Popup } from "./Popup";

interface ImportSaveDialogProps {
	isOpen: boolean;
	onClose: () => void;
	onImportSave: (encodedSave: string) => void;
}

export default function ImportSaveDialog({
	isOpen,
	onClose,
	onImportSave,
}: ImportSaveDialogProps) {
	const [saveString, setSaveString] = useState("");
	const [error, setError] = useState("");

	const close = () => {
		setSaveString("");
		setError("");
		onClose();
	};

	const handleImport = () => {
		try {
			onImportSave(saveString);
			close();
		} catch (caughtError) {
			setError(
				caughtError instanceof Error
					? caughtError.message
					: "Could not import this save.",
			);
		}
	};

	return (
		<Popup isOpen={isOpen} onClose={close} title="Import save">
			<label className="save-import-label" htmlFor="save-import">
				Paste a base64 save string
			</label>
			<textarea
				id="save-import"
				className="save-import-input"
				value={saveString}
				onChange={(event) => setSaveString(event.target.value)}
				rows={6}
			/>
			{error && (
				<p className="settings-error" role="alert">
					{error}
				</p>
			)}
			<div className="popup-actions">
				<button type="button" onClick={close}>
					Cancel
				</button>
				<button
					type="button"
					onClick={handleImport}
					disabled={!saveString.trim()}
				>
					Import
				</button>
			</div>
		</Popup>
	);
}
