import DocumentsWorkspace from "./DocumentsWorkspace";
import StatusBadge from "../../components/StatusBadge";
import { useDepartmentList, useToApprove } from "../../../hooks/documentHooks/useDocumentList";
import useListFilter from "../../../hooks/useListFilter";
import useKeepFresh from "../../../hooks/useKeepFresh";
import { useAppShell } from "../../../contexts/appShellContext";
import { age } from "../../../utils/documents";

const describe = (doc, waitsForMe) => ({
    person: doc.uploadedByEmployee,
    left: <StatusBadge document={doc} waitsForMe={waitsForMe} />,
    right: age(doc.uploadedDateTime).label,
});

const FILTERS = [
    { value: "all", label: "All" },
    { value: "progress", label: "In progress" },
    { value: "completed", label: "Completed" },
];

const DepartmentDocumentsPage = () => {
    const { canApprove } = useAppShell();
    const filter = useListFilter(FILTERS);
    const department = useDepartmentList(filter);
    const toApprove = useToApprove(canApprove);
    useKeepFresh(department, toApprove);

    return (
        <DocumentsWorkspace
            title="Department documents"
            subtitle="Sent to your department"
            basePath="/department-documents"
            groups={[{ list: department }]}
            filter={filter}
            searchPlaceholder="Search by title or sender"
            toApprove={toApprove}
            describe={describe}
            emptyTitle="No documents yet"
            emptyText="Documents that are sent to your department will be listed here."
        />
    );
};

export default DepartmentDocumentsPage;
