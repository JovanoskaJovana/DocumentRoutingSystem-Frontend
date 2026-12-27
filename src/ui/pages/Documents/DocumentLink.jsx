import { Navigate, useParams } from "react-router";
import { LoadError, Loading } from "../../components/Feedback";
import useAuth from "../../../hooks/useAuth";
import useDocument from "../../../hooks/documentHooks/useDocument";

// Old links to /documents/12 still work: they open the document in the list where it belongs.
const DocumentLink = () => {
    const { documentId } = useParams();
    const { user } = useAuth();
    const { document: doc, error, refresh } = useDocument(documentId);

    if (error) return <LoadError error={error} what="this document" onRetry={refresh} />;
    if (!doc) return <Loading />;
    const list = String(doc.uploadedByEmployeeId) === user?.sub ? "/my-documents" : "/department-documents";
    return <Navigate to={`${list}/${documentId}`} replace />;
};

export default DocumentLink;
