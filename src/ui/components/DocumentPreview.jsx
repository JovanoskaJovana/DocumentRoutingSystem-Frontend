import { useCallback, useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { LoadError, Loading } from "./Feedback";
import documentDownloadRepository from "../../repository/documentDownloadRepository";

// Shows the PDF inline. The API only has a download endpoint, so each preview is also
// recorded as a download (see docs/redesign-backlog.md, item 6).
const DocumentPreview = ({ documentId, versionId, title, height = "h-[720px]", className = "" }) => {
    const [url, setUrl] = useState(null);
    const [state, setState] = useState({ loading: false, error: null });

    const load = useCallback(async () => {
        if (!versionId) return;
        setState({ loading: true, error: null });
        try {
            const blob = await documentDownloadRepository.downloadPdf(documentId, versionId);
            setUrl(URL.createObjectURL(new Blob([blob], { type: "application/pdf" })));
            setState({ loading: false, error: null });
        } catch (error) {
            setState({ loading: false, error });
        }
    }, [documentId, versionId]);

    useEffect(() => {
        setUrl(null);
        load();
    }, [load]);

    useEffect(() => () => url && URL.revokeObjectURL(url), [url]);

    const frame = `w-full ${height} rounded-xl border border-slate-200 bg-white ${className}`;

    if (url) return <iframe title={`Preview of ${title}`} src={url} className={`${frame} shadow-raised`} />;

    return (
        <div className={`grid place-items-center ${frame}`}>
            {!versionId ? (
                <div className="flex flex-col items-center gap-2 text-center text-slate-400">
                    <FileText size={22} />
                    <p className="text-[13.5px]">No file is available to preview yet.</p>
                </div>
            ) : state.error ? (
                <LoadError error={state.error} what="the preview" onRetry={load} />
            ) : (
                <Loading label="Loading preview…" />
            )}
        </div>
    );
};

export default DocumentPreview;
