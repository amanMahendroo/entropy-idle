import type { PointerEvent, ReactNode } from "react";
import { useEffect, useRef } from "react";
import "../style/Popup.css";

interface PopupProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	children: ReactNode;
}

export function Popup({ isOpen, onClose, title, children }: PopupProps) {
	const dialogRef = useRef<HTMLDialogElement | null>(null);
	const closeRequested = useRef(false);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		closeRequested.current = false;
		if (isOpen) {
			if (!dialog.open) dialog.showModal();
		} else if (dialog.open) {
			dialog.close();
		}
	}, [isOpen]);

	const requestClose = () => {
		if (closeRequested.current) return;
		closeRequested.current = true;
		onClose();
	};

	const handleBackdropPointerDown = (
		event: PointerEvent<HTMLDialogElement>,
	) => {
		if (event.target === event.currentTarget) {
			requestClose();
		}
	};

	return (
		<dialog
			ref={dialogRef}
			className="game-popup"
			onPointerDown={handleBackdropPointerDown}
			onCancel={(event) => {
				event.preventDefault();
				requestClose();
			}}
			onKeyDown={(event) => {
				if (event.key === "Escape") {
					event.preventDefault();
					requestClose();
				}
			}}
		>
			<div className="game-popup-header">
				{title && <h3>{title}</h3>}
				<button
					type="button"
					onClick={requestClose}
					aria-label="Close popup"
					className="game-popup-close"
				>
					Close
				</button>
			</div>

			<div className="game-popup-content">{children}</div>
		</dialog>
	);
}
