import { useCallback, useSyncExternalStore } from "react";

// true while the window matches the query, for example "(min-width: 768px)".
const useMediaQuery = (query) => {
    const subscribe = useCallback(
        (onChange) => {
            const list = window.matchMedia(query);
            list.addEventListener("change", onChange);
            return () => list.removeEventListener("change", onChange);
        },
        [query]
    );
    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
};

export default useMediaQuery;
