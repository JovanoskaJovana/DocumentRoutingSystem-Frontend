import { useCallback, useState } from "react";
import useDocumentPage from "./useDocumentPage";
import documentRepository from "../../repository/documentRepository";

const STEP = 50;

// A list that grows: "Show more" loads the next 50. `total` is always the real number from the database.
const useDocumentList = (fetchPage, { size: firstSize = STEP, enabled = true } = {}) => {
    const [size, setSize] = useState(firstSize);
    const { data, content, totalElements, loading, error, refresh } = useDocumentPage(fetchPage, 0, size, enabled);

    return {
        content,
        total: totalElements,
        loaded: data != null || !enabled,
        loading,
        error,
        refresh,
        showMore: content.length < totalElements ? () => setSize((current) => current + STEP) : null,
    };
};

// `statuses` is one text, for example "FAILED_ROUTING,ROUTED", so it is the same value in every render.
const useMyDocuments = (statuses, { size, search = "", enabled } = {}) => {
    const fetchPage = useCallback((page, pageSize) => documentRepository.getMyDocuments(page, pageSize, statuses.split(","), search), [statuses, search]);
    return useDocumentList(fetchPage, { size, enabled });
};

const DEPARTMENT_STATUSES = { progress: ["ROUTED"], completed: ["APPROVED", "REJECTED"] }; // "all" sends no status

// What waits for this person's decision, the oldest first. Regular employees can't approve, so nothing is asked for them.
export const useToApprove = (canApprove) => useDocumentList(documentRepository.getRoutedToEmployeeInbox, { size: 200, enabled: canApprove });

export const useMyOpenDocuments = (size) => useMyDocuments("FAILED_ROUTING,ROUTED", { size });

// The two lists of My documents. A list that the filter hides isn't loaded.
export const useMyFilteredDocuments = ({ search, show }) => ({
    open: useMyDocuments({ action: "FAILED_ROUTING", review: "ROUTED" }[show] ?? "FAILED_ROUTING,ROUTED", { search, enabled: show !== "completed" }),
    completed: useMyDocuments("APPROVED,REJECTED", { search, enabled: show === "all" || show === "completed" }),
});

export const useDepartmentList = ({ size, search = "", show = "all" } = {}) => {
    const fetchPage = useCallback(
        (page, pageSize) => documentRepository.getRoutedToEmployeeDepartment(page, pageSize, DEPARTMENT_STATUSES[show], search),
        [search, show]
    );
    return useDocumentList(fetchPage, { size });
};
