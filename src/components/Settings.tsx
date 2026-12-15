import "../style/Settings.css";
import { useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import { NOTATION_OPTIONS } from "../constants/game";
import type { GameState } from "../types/game";
import HardResetDialog from "./HardResetDialog";
import ImportSaveDialog from "./ImportSaveDialog";

interface SettingsProps {
	state: GameState;
	onNotationChange: (notation: GameState["notation"]) => void;
	onReset: () => void;
	onImportSave: (encodedSave: string) => void;
	onExportSave: () => Promise<void>;
	onSoftReset: () => void;
}

export default function Settings({
	state,
	onNotationChange,
	onReset,
	onImportSave,
	onExportSave,
	onSoftReset,
}: SettingsProps) {
	const [isHardResetOpen, setIsHardResetOpen] = useState(false);
	const [isImportOpen, setIsImportOpen] = useState(false);
	const [error, setError] = useState("");

	return (
		<div className="settings-container">
			<button
				type="button"
				className="settings-button"
				onClick={() =>
					void onExportSave().catch((exportError: unknown) => {
						setError(
							exportError instanceof Error
								? exportError.message
								: "Could not copy the save to the clipboard.",
						);
					})
				}
			>
				Export Save
			</button>
			<button
				type="button"
				className="settings-button"
				onClick={() => {
					setError("");
					setIsImportOpen(true);
				}}
			>
				Import Save
			</button>
			<div className="settings-dropdown">
				<select
					className="settings-select"
					onChange={(e) => {
						const selected = NOTATION_OPTIONS.find(
							({ value }) => value === Number(e.target.value),
						);
						if (selected) onNotationChange(selected.value);
					}}
					value={state.notation}
				>
					{NOTATION_OPTIONS.map(({ value, label }) => (
						<option key={value} value={value}>
							Notation: {label}
						</option>
					))}
				</select>
				<LuChevronDown className="select-icon" />
			</div>
			<button
				type="button"
				className="settings-button"
				onClick={() => {
					setError("");
					setIsHardResetOpen(true);
				}}
			>
				Hard Reset
			</button>
			{state.bestInfinityTime !== null && (
				<button type="button" className="settings-button" onClick={onSoftReset}>
					Reset Infinity
				</button>
			)}
			{error && (
				<p className="settings-error" role="alert">
					{error}
				</p>
			)}
			<HardResetDialog
				isOpen={isHardResetOpen}
				onClose={() => setIsHardResetOpen(false)}
				onConfirm={onReset}
			/>
			<ImportSaveDialog
				isOpen={isImportOpen}
				onClose={() => setIsImportOpen(false)}
				onImportSave={(save) => {
					onImportSave(save);
					setIsImportOpen(false);
				}}
			/>
		</div>
	);
}
