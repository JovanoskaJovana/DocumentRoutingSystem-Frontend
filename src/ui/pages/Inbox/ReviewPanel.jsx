import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Check, ChevronDown, ChevronUp, Download, X } from "lucide-react";
import Button, { IconButton } from "../../components/Button";
import StatusBadge from "../../components/StatusBadge";
import DocumentPreview from "../../components/DocumentPreview";
import ActivityTimeline from "../../components/ActivityTimeline";
import { Person } from "../../components/Avatar";
import { LoadError, Loading, Spinner } from "../../components/Feedback";
import useDocumentAction from "../../../hooks/documentActionHooks/useDocumentAction";
import useDocumentVersions from "../../../hooks/documentVersionHooks/useDocumentVersions";
import useDownloadCurrent from "../../../hooks/documentDownloadHooks/useDownloadCurrent";
import { formatDate, timeAgo, versionIdFromUrl } from "../../../utils/documents";

const isTyping = (e) => e.target instanceof Element && e.target.closest("input, textarea, select");
// A confirmation dialog on top of the panel handles its own keys.
const dialogOpen = () => !!document.querySelector("[role=dialog][aria-modal=true]");

// Slides in over the Inbox list with everything needed to decide: the PDF on the left,
// details and activity on the right. Arrows (or J/K) move between documents without closing it.
const ReviewPanel = ({ doc, pending, position, total, onClose, onPrev, onNext, onApprove, onReject, deciding }) => {
    const { data: actions, loading: actionsLoading, error: actionsError, refresh: refreshActions } = useDocumentAction(doc.documentId, "all");
    const versions = useDocumentVersions(doc.documentId, 0, 1);
    const { download, loading: downloading } = useDownloadCurrent();
    const panelRef = useRef(null);

    const latest = versions.content[0];
    const waiting = timeAgo(doc.uploadedDateTime);

    useEffect(() => panelRef.current?.focus(), []);

    useEffect(() => {
        const onKey = (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey || dialogOpen()) return;
            if (e.key === "Escape") return onClose();
            if (isTyping(e)) return;
            if (e.key === "j" || e.key === "ArrowDown") {
                e.preventDefault();
                onNext?.();
            }
            if (e.key === "k" || e.key === "ArrowUp") {
                e.preventDefault();
                onPrev?.();
            }
            if (pending && !deciding && e.key === "a") onApprove(doc);
            if (pending && !deciding && e.key === "r") onReject(doc);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [doc, pending, deciding, onClose, onNext, onPrev, onApprove, onReject]);

    return (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/30 animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <aside
                ref={panelRef}
                tabIndex={-1}
                role="dialog"
                aria-modal="false"
                data-review-panel
                aria-label={`Review ${doc.title}`}
                className="flex flex-col h-full w-full max-w-[1120px] bg-white shadow-pop outline-none animate-[pop-in_.25s_cubic-bezier(.2,.8,.2,1)]"
            >
                <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                            <h2 className="truncate text-lg font-bold tracking-tight">{doc.title}</h2>
                            <StatusBadge status={pending ? "WAITING" : doc.documentStatus} />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[13px] text-slate-500">
                            <Person name={doc.uploadedByEmployee} />
                            <span>· {doc.currentVersion}</span>
                            {pending && waiting && <span className="font-semibold text-amber-700">· sent {waiting}</span>}
                        </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                        <span className="mr-1 text-xs text-slate-400 tabular-nums">
                            {position} of {total}
                        </span>
                        <IconButton icon={ChevronUp} label="Previous document (K)" disabled={!onPrev} onClick={onPrev} />
                        <IconButton icon={ChevronDown} label="Next document (J)" disabled={!onNext} onClick={onNext} />
                        <IconButton icon={X} label="Close (Esc)" onClick={onClose} />
                    </div>
                </header>

                <div className="flex-1 min-h-0 grid lg:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="min-h-[420px] p-4 bg-slate-50 lg:border-r border-slate-200">
                        <DocumentPreview
                            documentId={doc.documentId}
                            versionId={versionIdFromUrl(doc.currentVersionDownloadUrl)}
                            title={doc.title}
                            height="h-full min-h-[400px]"
                            className="h-full"
                        />
                    </div>

                    <div className="min-h-0 overflow-auto px-5 py-5 space-y-6">
                        <div className="flex items-center gap-2">
                            <Button size="sm" icon={Download} loading={downloading} onClick={() => download(doc)}>
                                Download
                            </Button>
                            <Link
                                to={`/documents/${doc.documentId}?tab=versions`}
                                className="inline-flex items-center gap-1 ml-auto text-[13px] font-semibold text-indigo-700 hover:underline"
                            >
                                Full history
                                <ArrowUpRight size={14} />
                            </Link>
                        </div>

                        <dl className="grid grid-cols-[100px_1fr] gap-y-3 m-0 text-[13.5px]">
                            <dt className="text-slate-400">Change note</dt>
                            <dd className="m-0">
                                {versions.loading ? <Spinner size={15} /> : versions.error ? <span className="text-rose-600">Failed to load</span> : latest?.changeNote || "—"}
                            </dd>
                            <dt className="text-slate-400">Version</dt>
                            <dd className="m-0 font-medium">
                                {doc.currentVersion}
                                {versions.totalElements > 1 && <span className="font-normal text-slate-400"> · {versions.totalElements} versions</span>}
                            </dd>
                            <dt className="text-slate-400">Uploaded</dt>
                            <dd className="m-0 font-medium">{formatDate(doc.uploadedDateTime, true)}</dd>
                        </dl>

                        <section>
                            <h3 className="mb-3 text-[15px] font-semibold">Activity</h3>
                            {actionsLoading ? (
                                <Loading className="py-6" />
                            ) : actionsError ? (
                                <LoadError compact className="!border-0 !px-0" error={actionsError} what="the activity" onRetry={refreshActions} />
                            ) : (
                                <ActivityTimeline actions={actions ?? []} />
                            )}
                        </section>
                    </div>
                </div>

                <footer className="flex items-center gap-2.5 px-6 py-4 border-t border-slate-200">
                    <p className="flex-1 text-xs text-slate-400">
                        <kbd className="kbd">J</kbd>/<kbd className="kbd">K</kbd> move{pending && <> · <kbd className="kbd">A</kbd> approve · <kbd className="kbd">R</kbd> reject</>}
                    </p>
                    {pending ? (
                        <>
                            <Button variant="reject" icon={X} disabled={deciding} onClick={() => onReject(doc)}>
                                Reject
                            </Button>
                            <Button variant="approve" icon={Check} disabled={deciding} onClick={() => onApprove(doc)}>
                                Approve
                            </Button>
                        </>
                    ) : (
                        <Button onClick={onClose}>Close</Button>
                    )}
                </footer>
            </aside>
        </div>
    );
};

export default ReviewPanel;
