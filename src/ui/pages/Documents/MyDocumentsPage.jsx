import DocumentsWorkspace from "./DocumentsWorkspace";
import StatusBadge from "../../components/StatusBadge";
import { useMyCompletedDocuments, useMyOpenDocuments, useToApprove } from "../../../hooks/documentHooks/useDocumentList";
import useKeepFresh from "../../../hooks/useKeepFresh";
import { useAppShell } from "../../../contexts/appShellContext";
import { age, STATUS } from "../../../utils/documents";

const describe = (doc) => ({
    person: doc.routedToEmployees?.[0] ?? doc.uploadedByEmployee,
    left: <StatusBadge document={doc} />,
    right: age(doc.uploadedDateTime).label,
});

const needsDepartment = (doc) => doc.documentStatus === STATUS.FAILED_ROUTING;

const MyDocumentsPage = () => {
    const { canApprove } = useAppShell();
    const open = useMyOpenDocuments();
    const completed = useMyCompletedDocuments();
    const toApprove = useToApprove(canApprove);
    useKeepFresh(open, completed, toApprove);

    return (
        <DocumentsWorkspace
            title="My documents"
            subtitle="Sent by you"
            basePath="/my-documents"
            groups={[
                { label: "Action needed", list: open, only: needsDepartment },
                { label: "In review", list: open, only: (doc) => !needsDepartment(doc) },
                { label: "Completed", list: completed },
            ]}
            toApprove={toApprove}
            describe={describe}
            emptyTitle="No documents yet"
            emptyText="Documents that you send will be listed here."
        />
    );
};

export default MyDocumentsPage;
