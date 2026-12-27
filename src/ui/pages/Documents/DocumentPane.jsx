import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { toast } from "react-toastify";
import { ChevronLeft, Download, FileText, History, Loader2, Maximize, Minimize, Pencil } from "lucide-react";
import Button from "../../components/Button";
import DepartmentChooser from "../../components/DepartmentChooser";
import DocumentPreview from "../../components/DocumentPreview";
import StatusBadge from "../../components/StatusBadge";
import { EmptyState, LoadError, Loading } from "../../components/Feedback";
import DocumentFacts from "./DocumentFacts";
import EditDocumentDialog from "./EditDocumentDialog";
import HistoryPanel from "./HistoryPanel";
import useAuth from "../../../hooks/useAuth";
import useDocument from "../../../hooks/documentHooks/useDocument";
import useSignDocumentAction from "../../../hooks/documentHooks/useSignDocumentActions";
import useDocumentVersions from "../../../hooks/documentVersionHooks/useDocumentVersions";
import useDocumentAction from "../../../hooks/documentActionHooks/useDocumentAction";
import useDownloadCurrent from "../../../hooks/documentDownloadHooks/useDownloadCurrent";
import useDocumentsChanged, { notifyDocumentsChanged } from "../../../hooks/useDocumentsChanged";
import { STATUS, versionIdFromUrl } from "../../../utils/documents";

const HISTORY_DELAY_MS = 1000; // the backend writes the history a moment after the decision

// A question under the button that opened it. Its buttons are lower than Reject, so a double click confirms nothing.
const RejectQuestion = ({ uploader, busy, onCancel, onReject }) => {
    const ref = useRef(null);
    const cancel = useRef(onCancel);
    cancel.current = onCancel;

    useEffect(() => {
        ref.current?.querySelector("button")?.focus();
        const onKey = (e) => e.key === "Escape" && cancel.current();
        const onPress = (e) => !ref.current?.contains(e.target) && cancel.current();
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onPress);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onPress);
        };
    }, []);

    return (
        <div ref={ref} role="dialog" aria-label="Reject this document?" className="absolute z-20 top-[calc(100%-4px)] right-[18px] w-[380px] max-w-[calc(100%-36px)] p-5 bg-white border border-line rounded-lg shadow-pop">
            <h3 className="text-[15px] font-semibold">Reject this document?</h3>
            <p>{uploader} will see your decision. It can't be changed later.</p>
            <div className="grid grid-cols-2 gap-2.5 mt-4">
                <Button size="lg" disabled={busy} onClick={onCancel}>
                    Cancel
                </Button>
                <Button size="lg" variant="reject" loading={busy} onClick={onReject}>
                    Reject
                </Button>
            </div>
        </div>
    );
};

const BarButton = ({ icon: Icon, label, hint = label, busy, className = "", ...props }) => (
    <button
        type="button"
        aria-label={hint}
        title={hint}
        disabled={busy}
        className={`flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[13px] font-semibold text-soft transition-colors hover:bg-tint hover:text-indigo-700 ${className}`}
        {...props}
    >
        {busy ? <Loader2 size={17} className="animate-spin" /> : <Icon size={17} strokeWidth={1.9} aria-hidden="true" />}
        {label}
    </button>
);

const DocumentPane = ({ documentId, basePath, query, waitsForMe, onDecided, historyOpen, onToggleHistory, fullscreen }) => {
    const { user } = useAuth();
    const { document: doc, error, refresh } = useDocument(documentId);
    const versions = useDocumentVersions(documentId, 0, 50);
    const actions = useDocumentAction(documentId);
    const { onApprove, onReject, loading: deciding } = useSignDocumentAction();
    const { download, loading: downloading } = useDownloadCurrent();
    const [asking, setAsking] = useState(false);
    const [decision, setDecision] = useState(null);
    const [editing, setEditing] = useState(false);

    useDocumentsChanged(() => {
        refresh();
        versions.refresh();
        actions.refresh();
        setTimeout(actions.refresh, HISTORY_DELAY_MS);
    });

    const frame = `flex flex-col min-w-0 bg-white ${fullscreen.active ? "fixed inset-0 z-30" : "flex-1"}`;

    if (!doc) {
        return (
            <section className={frame}>
                <Link to={basePath + query} className="md:hidden inline-flex items-center gap-1 px-4 h-12 font-semibold text-indigo-700">
                    <ChevronLeft size={18} /> Back to the list
                </Link>
                {!error ? (
                    <Loading label="Loading the document…" />
                ) : error.response?.status === 404 ? (
                    <EmptyState icon={FileText} title="Document not found">It may have been removed, or you don't have access to it.</EmptyState>
                ) : (
                    <LoadError error={error} what="this document" onRetry={refresh} />
                )}
            </section>
        );
    }

    // The backend checks these two again. Here they only decide which buttons are useful to show.
    const isUploader = doc.uploadedByEmployeeId != null && String(doc.uploadedByEmployeeId) === user?.sub;
    const canDecide = waitsForMe && doc.documentStatus === STATUS.ROUTED && !decision;
    const needsDepartment = doc.documentStatus === STATUS.FAILED_ROUTING && isUploader;
    const shown = decision ? { ...doc, documentStatus: decision } : doc;
    const latest = versions.content[0];
    // As wide as a sheet of paper. A wider page only makes the letters bigger.
    const column = `w-full mx-auto ${fullscreen.active ? "max-w-[1040px]" : "max-w-[860px]"}`;
    const isNewVersion = versions.totalElements > 1 && latest?.changeNote;

    const decide = async (action, status) => {
        const done = await action(doc.documentId);
        setAsking(false);
        if (done) {
            setDecision(status);
            onDecided(doc.documentId, status);
        } else {
            // A colleague was probably faster, so what we show is old. The error message says why.
            notifyDocumentsChanged();
        }
    };

    return (
        <section aria-label={doc.title} className={frame}>
            <header className="relative flex flex-wrap md:flex-nowrap items-center shrink-0 gap-x-4 gap-y-2.5 min-h-[72px] md:h-[72px] pl-3 md:pl-6 pr-[18px] max-md:py-2.5 border-b border-line">
                <Link to={basePath + query} aria-label="Back to the list" className="md:hidden grid place-items-center w-9 h-10 text-soft">
                    <ChevronLeft size={20} />
                </Link>
                <div className="flex flex-1 items-center gap-3 min-w-0 max-md:basis-3/4">
                    <h2 className="truncate text-lg leading-snug font-bold" title={doc.title}>
                        {doc.title}
                    </h2>
                    <span role="status" className="shrink-0">
                        <StatusBadge document={shown} waitsForMe={canDecide} />
                    </span>
                </div>
                {canDecide && (
                    <div className="flex gap-2.5 max-md:w-full">
                        <Button size="lg" variant="reject" className="flex-1 min-w-[120px]" disabled={deciding} onClick={() => setAsking(true)}>
                            Reject
                        </Button>
                        <Button size="lg" variant="approve" className="flex-1 min-w-[120px]" loading={deciding && !asking} disabled={deciding} onClick={() => decide(onApprove, STATUS.APPROVED)}>
                            Approve
                        </Button>
                    </div>
                )}
                {doc.documentStatus === STATUS.ROUTED && isUploader && !canDecide && !decision && (
                    <Button size="lg" icon={Pencil} onClick={() => setEditing(true)}>
                        Edit
                    </Button>
                )}
                {asking && canDecide && (
                    <RejectQuestion uploader={doc.uploadedByEmployee} busy={deciding} onCancel={() => setAsking(false)} onReject={() => decide(onReject, STATUS.REJECTED)} />
                )}
            </header>

            <DocumentFacts document={shown} isUploader={isUploader} canDecide={canDecide} decidedByMe={decision != null} actions={actions.data} />

            <div className="relative flex flex-1 min-h-0 bg-desk">
                <div className="flex flex-col flex-1 min-w-0 gap-3 p-3 md:p-5 overflow-y-auto">
                    <div className={`flex flex-wrap items-center justify-end gap-2 ${column} ${isNewVersion ? "" : "md:hidden"}`}>
                        {isNewVersion && (
                            <p className="flex-1 max-md:basis-full px-3.5 py-2 rounded-lg bg-peach text-[#5F2A0C] break-words">
                                <b className="font-semibold">Changed in version {latest.versionNumber?.replace(/^v/, "")}:</b> {latest.changeNote}
                            </p>
                        )}
                        {/* A phone has no space for the strip of the side panel. */}
                        <Button icon={History} className="md:hidden" onClick={onToggleHistory}>
                            History
                        </Button>
                    </div>
                    {needsDepartment && (
                        <div className={column}>
                            <DepartmentChooser
                                documentId={documentId}
                                onRouted={(department) => {
                                    toast.success(`Sent to ${department.name}`);
                                    notifyDocumentsChanged();
                                }}
                            />
                        </div>
                    )}
                    {/* The document with its own small bar, so no button covers the page. */}
                    <div className={`flex flex-col flex-1 min-h-[420px] bg-white border border-line rounded-lg shadow-raised overflow-hidden ${column}`}>
                        <div className="flex items-center gap-2 h-11 shrink-0 pl-4 pr-2 border-b border-line">
                            <FileText size={17} strokeWidth={1.9} className="shrink-0 text-indigo-700" aria-hidden="true" />
                            <span className="flex-1 min-w-0 truncate text-[13px] font-semibold">{doc.title}.pdf</span>
                            {doc.currentVersionDownloadUrl && (
                                <>
                                    <BarButton icon={Download} label="Download" hint="Download PDF" busy={downloading} onClick={() => download(doc)} />
                                    {fullscreen.supported && (
                                        <BarButton
                                            icon={fullscreen.active ? Minimize : Maximize}
                                            label={fullscreen.active ? "Exit full screen" : "Full screen"}
                                            hint={fullscreen.active ? "Exit full screen (Esc)" : "Full screen"}
                                            className="max-md:hidden"
                                            onClick={fullscreen.toggle}
                                        />
                                    )}
                                </>
                            )}
                        </div>
                        <div className="relative flex-1 min-h-0 overflow-hidden">
                            <DocumentPreview documentId={documentId} versionId={versionIdFromUrl(doc.currentVersionDownloadUrl)} title={doc.title} />
                        </div>
                    </div>
                </div>
                <HistoryPanel document={doc} actions={actions} versions={versions.content} open={historyOpen} onToggle={onToggleHistory} />
            </div>

            <EditDocumentDialog
                open={editing}
                onClose={() => setEditing(false)}
                documentId={documentId}
                currentTitle={doc.title}
                currentVersion={doc.currentVersion}
            />
        </section>
    );
};

export default DocumentPane;
