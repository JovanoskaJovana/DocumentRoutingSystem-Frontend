import { useCallback, useEffect, useState } from "react";
import documentRepository from "../../repository/documentRepository";

// The latest decisions and edits by other people on documents that concern this person.
const useUpdates = (limit) => {
    const [state, setState] = useState({ updates: null, error: null });

    const refresh = useCallback(async () => {
        try {
            const updates = await documentRepository.getUpdates(limit);
            setState({ updates, error: null });
        } catch (error) {
            console.error("Failed to fetch updates", error);
            setState((prev) => ({ ...prev, error }));
        }
    }, [limit]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return { ...state, refresh };
};

export default useUpdates;
