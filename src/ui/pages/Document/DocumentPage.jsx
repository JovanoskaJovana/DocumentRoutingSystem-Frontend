import { useEffect, useState } from "react";
import { useOutletContext, useParams, useSearchParams } from "react-router";
import { Check, CheckCircle2, Clock, Download, FileText, Pencil, Route, Upload } from "lucide-react";
import Page from "../../components/Page";
import Card, { CardHeader } from "../../components/Card";
import Segmented from "../../components/Segmented";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import DepartmentChooser from "../../components/DepartmentChooser";
import StatusBadge from "../../components/StatusBadge";
import DocumentPreview from "../../components/DocumentPreview";
import ActivityTimeline from "../../components/ActivityTimeline";
import { Person } from "../../components/Avatar";
import { EmptyState, LoadError, Loading, Spinner } from "../../components/Feedback";
import useDownloadCurrent from "../../../hooks/documentDownloadHooks/useDownloadCurrent";
import EditDocumentDialog from "./EditDocumentDialog";
import useAuth from "../../../hooks/useAuth";
import useDocument from "../../../hooks/documentHooks/useDocument";
import useDocumentVersions from "../../../hooks/documentVersionHooks/useDocumentVersions";
import useDocumentAction from "../../../hooks/documentActionHooks/useDocumentAction";
import useDocumentDownloads from "../../../hooks/documentDownloadHooks/useDocumentDownloads";
import useDownloadDocument from "../../../hooks/documentDownloadHooks/useDownloadDocument";
import useDocumentsChanged, { notifyDocumentsChanged } from "../../../hooks/useDocumentsChanged";
import { formatDate, versionIdFromUrl } from "../../../utils/documents";

const TABS = ["versions", "activity", "downloads"];

const RouteTimeline = ({ status, routedTo = [] }) => {
    const decided = status === "APPROVED" || status === "REJECTED";
    const failed = status === "FAILED_ROUTING";
    const steps = [
        { label: "Uploaded", sub: "Document received", state: "done", icon: Upload },
        failed
            ? { label: "Needs a department", sub: "Automatic routing found no match", state: "now", icon: Route }
            : { label: "Routed", sub: routedTo.length ? `To ${routedTo.join(", ")}` : "Sent for approval", state: "done", icon: Route },
        { label: decided ? "Reviewed" : "Awaiting approval", sub: decided ? "By the approver" : routedTo.length ? `Waiting on ${routedTo[0]}` : "Waiting on approver", state: decided ? "done" : status === "ROUTED" ? "now" : "todo", icon: Clock },
        {
            label: status === "APPROVED" ? "Approved" : status === "REJECTED" ? "Rejected" : "Decision",
            sub: decided ? "Final" : "Approve or reject",
            state: status === "APPROVED" ? "done" : status === "REJECTED" ? "rejected" : "todo",
            icon: CheckCircle2,
        },
    ];

    const dot = {
        done: "bg-indigo-600 border-indigo-600 text-white",
        now: "bg-amber-50 border-amber-500 text-amber-700 ring-4 ring-amber-500/15",
        todo: "bg-white border-slate-200 text-slate-400",
        rejected: "bg-rose-600 border-rose-600 text-white",
    };

    return (
        <ol className="flex items-start p-5 m-0 list-none">
            {steps.map((step, i) => (
                <li key={step.label} className="relative flex flex-1 flex-col items-center gap-2 text-center">
                    {i < steps.length - 1 && (
                        <span className={`absolute top-[13px] left-[calc(50%+18px)] right-[calc(-50%+18px)] h-0.5 rounded ${step.state === "done" ? "bg-indigo-300" : "bg-slate-200"}`} />
                    )}
                    <span className={`relative z-10 grid place-items-center w-7 h-7 rounded-full border-2 ${dot[step.state]}`}>
                        {step.state === "done" ? <Check size={14} strokeWidth={2.6} /> : <step.icon size={14} strokeWidth={2.2} />}
                    </span>
                    <p className="m-0 text-[13.5px] font-semibold">{step.label}</p>
                    <span className="max-w-[180px] text-[12.5px] text-slate-400">{step.sub}</span>
                </li>
            ))}
        </ol>
    );
};

const VersionDownload = ({ documentId, version, title }) => {
    const { downloadDocument, loading } = useDownloadDocument();
    const versionId = version.versionId ?? versionIdFromUrl(version.downloadUrl);
    return (
        <Button size="sm" variant="ghost" icon={Download} loading={loading} disabled={!versionId} onClick={() => downloadDocument(documentId, versionId, version.fileName ?? title)}>
            Download
        </Button>
    );
};

const DocumentPage = () => {
    const { documentId } = useParams();
    const [params, setParams] = useSearchParams();
    const { setCrumbs } = useOutletContext();
    const { user } = useAuth();
    const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "activity";
    const [scope, setScope] = useState("all");
    const [editOpen, setEditOpen] = useState(params.get("edit") === "1");
    const [reloadKey, setReloadKey] = useState(0);
    const [chooserOpen, setChooserOpen] = useState(false);
    const [routing, setRouting] = useState(false);

    const { document: doc, loading: docLoading, error: docError } = useDocument(documentId, reloadKey);
    const versions = useDocumentVersions(documentId, 0, 50);
    const actions = useDocumentAction(documentId, scope);
    const downloads = useDocumentDownloads(documentId);
    const { download, loading: downloading } = useDownloadCurrent();

    const refreshAll = () => {
        setReloadKey((k) => k + 1);
        versions.refresh();
        actions.refresh();
        downloads.refresh();
    };
    useDocumentsChanged(refreshAll);

    const title = doc?.title ?? actions.data?.[0]?.document ?? "Document";
    const status = doc?.documentStatus;
    // The backend checks this too: only the uploader may choose the department.
    const isUploader = doc?.uploadedByEmployeeId != null && String(doc.uploadedByEmployeeId) === user?.sub;
    const currentVersion = doc?.currentVersion ?? versions.content[0]?.versionNumber;
    const versionId = versionIdFromUrl(doc?.currentVersionDownloadUrl);

    useEffect(() => {
        setCrumbs([{ label: "Documents", to: "/documents" }, { label: title }]);
    }, [setCrumbs, title]);

    const setTab = (value) =>
        setParams((p) => {
            const next = new URLSearchParams(p);
            value === "activity" ? next.delete("tab") : next.set("tab", value);
            next.delete("edit");
            return next;
        }, { replace: true });

    // The whole page depends on the document itself, so a failure here replaces the page.
    if (docError && !doc) {
        return (
            <Page>
                {docError.response?.status === 404 ? (
                    <EmptyState icon={FileText} title="Document not found">It may have been removed, or you don't have access to it.</EmptyState>
                ) : (
                    <Card>
                        <LoadError error={docError} what="this document" onRetry={refreshAll} />
                    </Card>
                )}
            </Page>
        );
    }

    return (
        <Page>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div className="flex items-start gap-4 min-w-0">
                    <span className="grid place-items-center w-12 h-12 shrink-0 rounded-xl bg-indigo-50 text-indigo-600">
                        <FileText size={22} />
                    </span>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                            {doc ? (
                                <h1 className="truncate text-2xl font-bold tracking-tight">{title}</h1>
                            ) : (
                                <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-slate-400"><Spinner size={22} /> Loading document…</h1>
                            )}
                            {status && <StatusBadge status={status} />}
                        </div>
                        {docLoading && !doc ? (
                            <p className="mt-1.5 text-[13px] text-slate-400">Fetching details from the server</p>
                        ) : (
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[13px] text-slate-400">
                            <Person name={doc?.uploadedByEmployee} />
                            {currentVersion && <span>· {currentVersion}</span>}
                            {doc?.uploadedDateTime && <span>· Uploaded {formatDate(doc.uploadedDateTime)}</span>}
                        </div>
                        )}
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button icon={Download} loading={downloading} disabled={!versionId} onClick={() => download({ ...doc, documentId, title })}>
                        Download
                    </Button>
                    {status === "FAILED_ROUTING" && isUploader && (
                        <Button variant="primary" icon={Route} onClick={() => setChooserOpen(true)}>
                            Choose department
                        </Button>
                    )}
                    {status === "ROUTED" && (
                        <Button variant="primary" icon={Pencil} onClick={() => setEditOpen(true)}>
                            Edit
                        </Button>
                    )}
                </div>
            </div>

            {docLoading && !doc && <Card className="mb-5"><Loading label="Loading route…" /></Card>}
            {status && (
                <Card className="mb-5">
                    <RouteTimeline status={status} routedTo={doc?.routedToEmployees ?? []} />
                </Card>
            )}

            <div className="grid xl:grid-cols-[minmax(0,1fr)_400px] gap-5 items-start">
                <section aria-label={`Preview of ${title}`} className="min-w-0">
                    <DocumentPreview documentId={documentId} versionId={versionId} title={title} height="h-[760px]" />
                </section>

                <div className="flex flex-col gap-4 min-w-0">
                    <Card>
                        <CardHeader title="Details" />
                        <dl className="grid grid-cols-[110px_1fr] gap-y-3 px-[18px] pb-[18px] m-0 text-[13.5px]">
                            <dt className="text-slate-400">Owner</dt>
                            <dd className="m-0 font-medium min-w-0"><Person name={doc?.uploadedByEmployee} /></dd>
                            <dt className="text-slate-400">Status</dt>
                            <dd className="m-0">{status ? <StatusBadge status={status} /> : "—"}</dd>
                            <dt className="text-slate-400">Version</dt>
                            <dd className="m-0 font-medium">{currentVersion ?? "—"}{versions.totalElements > 1 && <span className="text-slate-400"> of {versions.totalElements}</span>}</dd>
                            <dt className="text-slate-400">Uploaded</dt>
                            <dd className="m-0 font-medium">{formatDate(doc?.uploadedDateTime)}</dd>
                            {doc?.routedToEmployees?.length > 0 && (
                                <>
                                    <dt className="text-slate-400">{doc.routedToEmployees.length > 1 ? "Approvers" : "Approver"}</dt>
                                    <dd className="m-0 flex flex-col gap-2 min-w-0">
                                        {doc.routedToEmployees.map((name) => (
                                            <Person key={name} name={name} className="font-medium" />
                                        ))}
                                    </dd>
                                </>
                            )}
                        </dl>
                    </Card>

                    <Card className="overflow-hidden">
                        <div className="p-3 border-b border-slate-100">
                            <Segmented
                                stretch
                                label="Document history"
                                value={tab}
                                onChange={setTab}
                                options={[
                                    { value: "versions", label: "Versions", count: versions.loading || versions.error ? undefined : versions.totalElements },
                                    { value: "activity", label: "Activity", count: actions.loading || actions.error ? undefined : actions.data?.length ?? 0 },
                                    { value: "downloads", label: "Downloads", count: downloads.loading || downloads.error ? undefined : downloads.data?.length ?? 0 },
                                ]}
                            />
                        </div>

                        {tab === "versions" &&
                            (versions.loading && !versions.data ? (
                                <Loading />
                            ) : versions.error ? (
                                <LoadError error={versions.error} what="the versions" onRetry={versions.refresh} />
                            ) : versions.content.length ? (
                                <ul className="m-0 p-0 list-none">
                                    {versions.content.map((v, i) => (
                                        <li key={v.versionId ?? v.versionNumber ?? i} className="flex items-start gap-3 px-4 py-3 border-t border-slate-100 first:border-0">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <b className="font-semibold">{v.versionNumber}</b>
                                                    {v.versionNumber === currentVersion && <span className="px-1.5 py-px rounded-md bg-slate-100 text-xs font-semibold text-slate-600">Current</span>}
                                                </div>
                                                <p className="mt-0.5 text-[13px] text-slate-600">{v.changeNote || "No change note"}</p>
                                                <div className="mt-1 text-[12.5px] text-slate-400"><Person name={v.uploadedByEmployee} /></div>
                                            </div>
                                            <VersionDownload documentId={documentId} version={v} title={title} />
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <EmptyState title="No versions yet" />
                            ))}

                        {tab === "activity" && (
                            <div className="px-4 pt-3 pb-4">
                                <div className="flex justify-end mb-3">
                                    <div className="inline-flex p-0.5 rounded-lg bg-slate-100">
                                        {["all", "mine"].map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                aria-pressed={scope === s}
                                                onClick={() => setScope(s)}
                                                className={`h-7 px-3 rounded-md text-[13px] font-medium transition ${scope === s ? "bg-white text-slate-900 shadow-card" : "text-slate-500 hover:text-slate-900"}`}
                                            >
                                                {s === "all" ? "Everyone" : "Only me"}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                {actions.loading ? (
                                    <Loading className="py-6" />
                                ) : actions.error ? (
                                    <LoadError compact className="!border-0 !px-0" error={actions.error} what="the activity" onRetry={actions.refresh} />
                                ) : (
                                    <ActivityTimeline actions={actions.data ?? []} emptyText={scope === "mine" ? "You haven't acted on this document yet." : "No activity yet."} />
                                )}
                            </div>
                        )}

                        {tab === "downloads" &&
                            (downloads.loading && !downloads.data?.length ? (
                                <Loading />
                            ) : downloads.error ? (
                                <LoadError error={downloads.error} what="the downloads" onRetry={downloads.refresh} />
                            ) : downloads.data?.length ? (
                                <ul className="m-0 p-0 list-none">
                                    {downloads.data.map((d) => (
                                        <li key={d.downloadId} className="flex items-center gap-3 px-4 py-3 border-t border-slate-100 first:border-0">
                                            <Person name={d.employee} className="flex-1 font-medium text-slate-700" />
                                            <span className="text-[12.5px] text-slate-400 whitespace-nowrap">
                                                {d.versionNumber} · {formatDate(d.downloadedAt, true)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <EmptyState icon={Download} title="No downloads yet" />
                            ))}
                    </Card>
                </div>
            </div>

            <Modal
                open={chooserOpen}
                onClose={() => !routing && setChooserOpen(false)}
                title="Choose department"
                description={title}
            >
                <DepartmentChooser
                    documentId={documentId}
                    onBusyChange={setRouting}
                    onRouted={() => {
                        setChooserOpen(false);
                        notifyDocumentsChanged();
                        // The backend writes the history a moment later, so ask for it once more.
                        setTimeout(actions.refresh, 1000);
                    }}
                />
            </Modal>

            <EditDocumentDialog
                open={editOpen}
                onClose={() => {
                    setEditOpen(false);
                    if (params.get("edit")) setTab(tab);
                }}
                documentId={documentId}
                currentTitle={doc?.title}
                currentVersion={currentVersion}
                onSaved={refreshAll}
            />
        </Page>
    );
};

export default DocumentPage;
