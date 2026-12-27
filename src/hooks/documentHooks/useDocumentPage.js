import { useCallback, useEffect, useRef, useState } from "react";

const initialState = {
    data: null,
    loading: true,
    error: null
};

// Loads one page of documents. `fetchPage(page, size)` is a function of documentRepository.
const useDocumentPage = (fetchPage, page, size, enabled = true) => {

    const [state, setState] = useState(initialState);
    const lastRequest = useRef(0);

    // silent: a refresh in the background. It shows no spinner, and if it fails, the old data stays until the next one.
    const refresh = useCallback(async ({ silent = false } = {}) => {
        const request = ++lastRequest.current;

        if (!enabled) {
            setState({ data: null, loading: false, error: null });
            return;
        }
        if (!silent) setState((prev) => ({ ...prev, loading: true, error: null }));

        try {
            const data = await fetchPage(page, size);
            // A newer request has started, so this answer may already be old.
            if (request !== lastRequest.current) return;
            setState({ data, loading: false, error: null });
            return data;
        } catch (error) {
            console.error("Failed to fetch documents", error);
            if (request !== lastRequest.current) return;
            setState((prev) => (silent && prev.data ? { ...prev, loading: false } : { data: null, loading: false, error }));
        }
    }, [fetchPage, page, size, enabled]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return {
        ...state,
        refresh,
        content: state.data?.content ?? [],
        totalPages: state.data?.totalPages ?? 0,
        totalElements: state.data?.totalElements ?? 0
    };
};

export default useDocumentPage;
