"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { afterNextPaint } from "@/lib/after-paint";
import type { Achievement } from "@/utils/achievements";
import type { LevelUpData } from "./LevelUpModal";
import { SoundManager } from "@/utils/soundManager";

const AchievementNotification = dynamic(() => import("./AchievementNotification").then(module => module.AchievementNotification), { ssr: false });
const LevelUpModal = dynamic(() => import("./LevelUpModal").then(module => module.LevelUpModal), { ssr: false });

/** Subscribe immediately; download celebration UI only when a reward actually occurs. */
export function ProgressNotifications() {
    const [notifications, setNotifications] = useState<Achievement[]>([]);
    const [level, setLevel] = useState<LevelUpData | null>(null);
    useEffect(() => {
        const pending = new Set<() => void>();
        const defer = (task: () => void) => {
            const cancel = afterNextPaint(() => { pending.delete(cancel); task(); });
            pending.add(cancel);
        };
        const achievements = (event: Event) => {
            const data = (event as CustomEvent<Achievement[]>).detail;
            if (!Array.isArray(data) || !data.length) return;
            defer(() => {
                setNotifications(previous => [...previous, ...data]);
                SoundManager.play("success");
            });
        };
        const levelUp = (event: Event) => {
            const data = (event as CustomEvent<LevelUpData>).detail;
            if (data && Number.isFinite(data.level)) defer(() => setLevel(data));
        };
        window.addEventListener("achievement_unlocked", achievements);
        window.addEventListener("level_up", levelUp);
        return () => {
            window.removeEventListener("achievement_unlocked", achievements);
            window.removeEventListener("level_up", levelUp);
            pending.forEach(cancel => cancel());
        };
    }, []);

    return <>
        {notifications.length > 0 && <div className="fixed top-20 right-4 sm:right-6 z-[55] space-y-3 w-[calc(100vw-2rem)] max-w-sm">
            {notifications.map((achievement, index) => <AchievementNotification
                key={`${achievement.id}-${achievement.unlockedAt ?? index}`}
                achievement={achievement}
                onClose={() => setNotifications(previous => previous.filter(item => item !== achievement))}
            />)}
        </div>}
        {level && <LevelUpModal data={level} onClose={() => setLevel(null)} />}
    </>;
}
