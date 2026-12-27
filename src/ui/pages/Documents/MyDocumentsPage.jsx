import DocumentsWorkspace from "./DocumentsWorkspace";
import StatusBadge from "../../components/StatusBadge";
import { useMyFilteredDocuments, useToApprove } from "../../../hooks/documentHooks/useDocumentList";
import useListFilter from "../../../hooks/useListFilter";
import useKeepFresh from "../../../hooks/useKeepFresh";
import { useAppShell } from "../../../contexts/appShellContext";
import { age, STATUS } from "../../../utils/documents";

const describe = (doc) => ({
    person: doc.routedToEmployees?.[0] ?? doc.uploadedByEmployee,
    left: <StatusBadge document={doc} />,
    right: age(doc.uploadedDateTime).label,
});

const needsDepartment = (doc) => doc.documentStatus === STATUS.FAILED_ROUTING;

const FILTERS = [
    { value: "all", label: "All" },
    { value: "action", label: "Action needed" },
    { value: "review", label: "In review" },
    { value: "completed", label: "Completed" },
];

const MyDocumentsPage = () => {
    const { canApprove } = useAppShell();
    const filter = useListFilter(FILTERS);
    const { open, completed } = useMyFilteredDocuments(filter);
    const toApprove = useToApprove(canApprove);
    useKeepFresh(open, completed, toApprove);

    const groups = [
        { show: "action", label: "Action needed", list: open, only: needsDepartment },
        { show: "review", label: "In review", list: open, only: (doc) => !needsDepartment(doc) },
        { show: "completed", label: "Completed", list: completed },
    ];

    return (
        <DocumentsWorkspace
            title="My documents"
            subtitle="Sent by you"
            basePath="/my-documents"
            groups={groups.filter(({ show }) => filter.show === "all" || filter.show === show)}
            filter={filter}
            searchPlaceholder="Search by title"
            toApprove={toApprove}
            describe={describe}
            emptyTitle="No documents yet"
            emptyText="Documents that you send will be listed here."
        />
    );
};

export default MyDocumentsPage;
