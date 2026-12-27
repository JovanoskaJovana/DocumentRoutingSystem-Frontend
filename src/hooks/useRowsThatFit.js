import { useEffect, useRef, useState } from "react";

// How many rows fit into an element. The element's height must come from the window, not from its rows.
const useRowsThatFit = (rowHeight, atLeast) => {
    const ref = useRef(null);
    const [rows, setRows] = useState(atLeast);

    useEffect(() => {
        const observer = new ResizeObserver(([entry]) => setRows(Math.max(atLeast, Math.floor(entry.contentRect.height / rowHeight))));
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [rowHeight, atLeast]);

    return [ref, rows];
};

export default useRowsThatFit;
