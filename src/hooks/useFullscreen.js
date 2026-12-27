import { useCallback, useEffect, useState } from "react";

// Puts the whole browser on full screen. The page itself decides what fills it, so messages and dialogs still work.
// Esc closes it: the browser does that, also when the person has clicked inside the PDF.
const useFullscreen = () => {
    const [active, setActive] = useState(() => document.fullscreenElement != null);

    useEffect(() => {
        const onChange = () => setActive(document.fullscreenElement != null);
        document.addEventListener("fullscreenchange", onChange);
        return () => {
            document.removeEventListener("fullscreenchange", onChange);
            if (document.fullscreenElement) document.exitFullscreen();
        };
    }, []);

    const toggle = useCallback(() => {
        const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
        change.catch((error) => console.error("Full screen was refused", error));
    }, []);

    return { active, toggle, supported: document.fullscreenEnabled };
};

export default useFullscreen;
