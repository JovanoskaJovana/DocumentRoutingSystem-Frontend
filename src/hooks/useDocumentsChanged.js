import { useEffect, useRef } from "react";

// Lightweight app-wide signal so lists can refresh after an upload, approval or edit.
const EVENT = "flowdesk:documents-changed";

export const notifyDocumentsChanged = () => window.dispatchEvent(new Event(EVENT));

const useDocumentsChanged = (callback) => {
    const latest = useRef(callback);
    latest.current = callback;

    useEffect(() => {
        const handler = () => latest.current?.();
        window.addEventListener(EVENT, handler);
        return () => window.removeEventListener(EVENT, handler);
    }, []);
};

export default useDocumentsChanged;
