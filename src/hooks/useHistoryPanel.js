import { useState } from "react";
import useMediaQuery from "./useMediaQuery";

const KEY = "flowdesk.history";

const read = () => {
    try {
        return localStorage.getItem(KEY);
    } catch {
        return null;
    }
};

const save = (value) => {
    try {
        localStorage.setItem(KEY, value);
    } catch {
        // The browser doesn't allow storage. The panel still works, it only forgets the choice.
    }
};

// History works like the sidebar: it is open at first, and then it stays how the person left it,
// on every page and also after a refresh.
const useHistoryPanel = () => {
    const besideDocument = useMediaQuery("(min-width: 1280px)");
    const enoughSpace = useMediaQuery("(min-width: 1440px)");
    const [choice, setChoice] = useState(read); // "open", "closed" or null: nothing chosen yet
    const [openOverDocument, setOpenOverDocument] = useState(false);

    // In a small window the panel covers the document, so it opens only when the person asks.
    const open = !besideDocument ? openOverDocument : choice ? choice === "open" : enoughSpace;

    const toggle = () => {
        if (!besideDocument) return setOpenOverDocument(!open);
        const next = open ? "closed" : "open";
        setChoice(next);
        save(next);
    };

    return { open, toggle };
};

export default useHistoryPanel;
