import { useCallback, useEffect, useRef, useState } from "react";
import type { Achievement } from "../types/game";

export interface GameNotification {
	id: string;
	kind: "achievement" | "confirmation";
	title: string;
	description: string;
}

interface NotificationQueue {
	notifications: GameNotification[];
	notify: (title: string, description: string) => void;
	clear: (achievements: Achievement[]) => void;
}

const achievedIds = (achievements: Achievement[]): Set<number> =>
	new Set(
		achievements
			.filter((achievement) => achievement.achieved)
			.map((achievement) => achievement.id),
	);

export const useNotificationQueue = (
	achievements: Achievement[],
	paused: boolean,
	initialNotifications: GameNotification[],
): NotificationQueue => {
	const [notifications, setNotifications] = useState(initialNotifications);
	const nextNotificationId = useRef(0);
	const seenAchievements = useRef(achievedIds(achievements));

	useEffect(() => {
		const newlyAchieved = achievements.filter((achievement) => {
			if (
				!achievement.achieved ||
				seenAchievements.current.has(achievement.id)
			) {
				return false;
			}
			seenAchievements.current.add(achievement.id);
			return true;
		});

		if (newlyAchieved.length > 0) {
			setNotifications((current) => [
				...current,
				...newlyAchieved.map((achievement) => ({
					id: `achievement-${achievement.id}`,
					kind: "achievement" as const,
					title: achievement.title,
					description: achievement.description,
				})),
			]);
		}
	}, [achievements]);

	useEffect(() => {
		if (notifications.length === 0 || paused) return;
		const timeout = window.setTimeout(() => {
			setNotifications((current) => current.slice(1));
		}, 5000);
		return () => window.clearTimeout(timeout);
	}, [notifications, paused]);

	const notify = useCallback((title: string, description: string) => {
		nextNotificationId.current += 1;
		setNotifications((current) => [
			...current,
			{
				id: `confirmation-${nextNotificationId.current}`,
				kind: "confirmation",
				title,
				description,
			},
		]);
	}, []);

	const clear = useCallback((nextAchievements: Achievement[]) => {
		seenAchievements.current = achievedIds(nextAchievements);
		setNotifications([]);
	}, []);

	return { notifications, notify, clear };
};
