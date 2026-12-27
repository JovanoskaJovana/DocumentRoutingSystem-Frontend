import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

const WAIT_MS = 300;

// The search and the status filter above a list. They live in the URL (?search=printer&show=review),
// so a refresh, Back and a sent link keep them.
// `options` are the statuses that this page offers: [{ value, label }]. The first one is "all".
const useListFilter = (options) => {
    const [params, setParams] = useSearchParams();
    const search = params.get("search") ?? "";
    const show = options.some(({ value }) => value === params.get("show")) ? params.get("show") : "all";

    const [text, setText] = useState(search); // what is in the field; the URL follows when the person stops typing
    const written = useRef(search);
    const timer = useRef(null);

    const write = (name, value) =>
        setParams(
            (current) => {
                const next = new URLSearchParams(current);
                if (value) next.set(name, value);
                else next.delete(name);
                return next;
            },
            { replace: true }
        );
    const latestWrite = useRef(write);
    latestWrite.current = write;

    const applySearch = (value) => {
        clearTimeout(timer.current);
        written.current = value.trim();
        latestWrite.current("search", written.current);
    };

    // The URL was changed from outside, for example with a click in the sidebar.
    useEffect(() => {
        if (search === written.current) return;
        clearTimeout(timer.current);
        written.current = search;
        setText(search);
    }, [search]);
    useEffect(() => () => clearTimeout(timer.current), []);

    return {
        options,
        search,
        show,
        text,
        active: search !== "" || show !== "all",
        type: (value) => {
            setText(value);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => applySearch(value), WAIT_MS);
        },
        clearSearch: () => {
            setText("");
            applySearch("");
        },
        choose: (value) => write("show", value === "all" ? null : value),
        clear: () => {
            clearTimeout(timer.current);
            setText("");
            written.current = "";
            setParams({}, { replace: true });
        },
    };
};

export default useListFilter;
