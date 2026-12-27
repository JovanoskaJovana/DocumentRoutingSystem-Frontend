import { useCallback, useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { LoadError, Loading } from "./Feedback";
import documentDownloadRepository from "../../repository/documentDownloadRepository";

// Without the browser's own toolbar, and as wide as the frame. Chrome and Edge understand this, other browsers ignore it.
const VIEW = "#toolbar=0&navpanes=0&view=FitH";

// Shows the PDF inline and fills its parent, which has to be `relative overflow-hidden`. The API only has a download endpoint, so each preview is also
// recorded as a download (see docs/redesign-backlog.md, item 6).
const DocumentPreview = ({ documentId, versionId, title }) => {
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

    // Chrome draws a dark edge of a few pixels around the page. The left and the top edge are moved out of sight.
    if (url) return <iframe title={`Preview of ${title}`} src={url + VIEW} className="absolute -left-1.5 -top-[5px] w-[calc(100%+6px)] h-[calc(100%+5px)] bg-white" />;

    return (
        <div className="grid place-items-center h-full">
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
