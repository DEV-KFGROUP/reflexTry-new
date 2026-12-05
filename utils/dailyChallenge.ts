import { safeStorage } from './safeStorage';

export interface DailyChallenge {
    id: string;
    date: string;
    toolId: string;
    target: number;
    unit: string;
    description: string;
    reward: string;
}

/** Challenges reset at midnight in the player's local timezone. */
export function localDay(date = new Date()): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const DAILY_CHALLENGE_POOL = [
    { id: 'sequence-memory', label: 'Sequence Memory', path: '/memory/sequence', target: 8, unit: 'pts', description: 'Complete 8 sequence stages' },
    { id: 'reaction-time', label: 'Reaction Time', path: '/reflex/reaction', target: 200, unit: 'ms', description: 'Average under 200ms' },
    { id: 'typing-speed', label: 'Typing Speed', path: '/speed/typing', target: 50, unit: 'wpm', description: 'Type 50 correct WPM' },
    { id: 'cps-test', label: 'Click Speed (CPS)', path: '/speed/click', target: 10, unit: 'cps', description: 'Click 10 CPS' },
] as const;

export function getDailyChallengeForDate(date = new Date()): DailyChallenge {
    const today = localDay(date);
    const seed = [...today].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
    const tool = DAILY_CHALLENGE_POOL[seed % DAILY_CHALLENGE_POOL.length];
    return {
        id: `daily_v2_${today}`,
        date: today,
        toolId: tool.id,
        target: tool.target,
        unit: tool.unit,
        description: tool.description,
        reward: '🏆 Daily Challenge Badge',
    };
}

export const DailyChallenge = {
    getToday(date = new Date()): DailyChallenge {
        return getDailyChallengeForDate(date);
    },
    checkCompletion(toolId: string, score: number, unit: string): boolean {
        const challenge = DailyChallenge.getToday();
        if (!challenge || challenge.toolId !== toolId || challenge.unit !== unit || !Number.isFinite(score) || score <= 0) return false;
        const completed = unit === 'ms' ? score <= challenge.target : score >= challenge.target;
        if (!completed || DailyChallenge.isCompleted()) return false;
        return safeStorage.setItem(`reflexhub_daily_completed_${localDay()}`, 'true');
    },
    isCompleted(): boolean {
        return safeStorage.getItem(`reflexhub_daily_completed_${localDay()}`) === 'true';
    },
    getStreak(): number {
        let streak = 0;
        const date = new Date();
        // Yesterday's streak is still active until today's opportunity ends.
        if (!DailyChallenge.isCompleted()) date.setDate(date.getDate() - 1);
        for (let i = 0; i < 365; i++) {
            if (safeStorage.getItem(`reflexhub_daily_completed_${localDay(date)}`) !== 'true') break;
            streak++;
            date.setDate(date.getDate() - 1);
        }
        return streak;
    },
};
