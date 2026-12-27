import { useEffect, useRef } from "react";

const EVERY_MS = 60000;
const NOT_AGAIN_WITHIN_MS = 10000;

// Refreshes numbers that other people can change: every minute, and when the person comes back to the tab.
// A hidden tab asks nothing. Quick switching between tabs doesn't cause a request every time.
const useAutoRefresh = (callback) => {
    const latest = useRef(callback);
    latest.current = callback;

    useEffect(() => {
        let lastRun = Date.now();

        const run = () => {
            if (document.visibilityState !== "visible") return;
            lastRun = Date.now();
            latest.current?.();
        };
        const onReturn = () => {
            if (Date.now() - lastRun > NOT_AGAIN_WITHIN_MS) run();
        };

        const timer = setInterval(run, EVERY_MS);
        document.addEventListener("visibilitychange", onReturn);
        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", onReturn);
        };
    }, []);
};

export default useAutoRefresh;
