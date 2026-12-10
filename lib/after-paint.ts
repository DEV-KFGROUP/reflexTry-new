/** Give the interaction's visual update a paint opportunity before secondary work. */
export function afterNextPaint(task: () => void): () => void {
    let finished = false;
    let frame: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let fallback: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
        if (finished) return;
        finished = true;
        clearTimeout(fallback);
        clearTimeout(timer);
        if (frame !== undefined) window.cancelAnimationFrame(frame);
        task();
    };
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function" && document.visibilityState !== "hidden") {
        frame = window.requestAnimationFrame(() => { timer = setTimeout(run, 0); });
        // A hidden/backgrounded tab must not strand completed-game rewards.
        fallback = setTimeout(run, 250);
    } else {
        timer = setTimeout(run, 0);
    }
    return () => {
        finished = true;
        clearTimeout(timer);
        clearTimeout(fallback);
        if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
}
