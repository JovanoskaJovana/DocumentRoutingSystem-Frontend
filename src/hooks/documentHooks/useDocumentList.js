import { useState } from "react";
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

const openDocuments = (page, size) => documentRepository.getMyDocuments(page, size, ["FAILED_ROUTING", "ROUTED"]);
const completedDocuments = (page, size) => documentRepository.getMyDocuments(page, size, ["APPROVED", "REJECTED"]);

// What waits for this person's decision, the oldest first. Regular employees can't approve, so nothing is asked for them.
export const useToApprove = (canApprove) => useDocumentList(documentRepository.getRoutedToEmployeeInbox, { size: 200, enabled: canApprove });
export const useMyOpenDocuments = (size) => useDocumentList(openDocuments, { size });
export const useMyCompletedDocuments = () => useDocumentList(completedDocuments);
export const useDepartmentList = (size) => useDocumentList(documentRepository.getRoutedToEmployeeDepartment, { size });
