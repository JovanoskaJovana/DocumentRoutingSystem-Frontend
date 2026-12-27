import DocumentsWorkspace from "./DocumentsWorkspace";
import { Tag } from "../../components/StatusBadge";
import { useToApprove } from "../../../hooks/documentHooks/useDocumentList";
import useKeepFresh from "../../../hooks/useKeepFresh";
import { age } from "../../../utils/documents";

const describe = (doc) => {
    const { label, long } = age(doc.uploadedDateTime);
    return { person: doc.uploadedByEmployee, left: doc.uploadedByEmployee, right: long ? <Tag tone="orange">{label}</Tag> : label };
};

const ToApprovePage = () => {
    const toApprove = useToApprove(true);
    useKeepFresh(toApprove);

    return (
        <DocumentsWorkspace
            title="To approve"
            subtitle={!toApprove.loaded ? "Waiting for you" : toApprove.total > 0 ? `${toApprove.total} waiting, the oldest is first` : "Nothing is waiting"}
            basePath="/to-approve"
            groups={[{ list: toApprove }]}
            toApprove={toApprove}
            describe={describe}
            openNext
            emptyTitle="No documents to approve"
            emptyText="New documents will be listed here."
        />
    );
};

export default ToApprovePage;
