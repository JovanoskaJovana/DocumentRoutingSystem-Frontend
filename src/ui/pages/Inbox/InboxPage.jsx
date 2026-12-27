import { useCallback, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import { Check, CheckCircle2, ChevronRight, Clock, History, Inbox, X } from "lucide-react";
import Page from "../../components/Page";
import Card from "../../components/Card";
import Segmented from "../../components/Segmented";
import Button from "../../components/Button";
import StatusBadge from "../../components/StatusBadge";
import Modal from "../../components/Modal";
import { Person } from "../../components/Avatar";
import { EmptyState, LoadError, Loading, Pagination } from "../../components/Feedback";
import ReviewPanel from "./ReviewPanel";
import useDocumentInbox from "../../../hooks/documentHooks/useDocumentInbox";
import useDocumentHistory from "../../../hooks/documentHooks/useDocumentHistory";
import useSignDocumentAction from "../../../hooks/documentHooks/useSignDocumentActions";
import useDocumentsChanged, { notifyDocumentsChanged } from "../../../hooks/useDocumentsChanged";
import { formatDate, timeAgo } from "../../../utils/documents";

const PAGE_SIZE = 20;
const TWO_DAYS = 2 * 24 * 60 * 60 * 1000;

const Th = ({ children, className = "" }) => (
    <th className={`px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-400 whitespace-nowrap first:rounded-tl-xl last:rounded-tr-xl ${className}`}>{children}</th>
);

const Waiting = ({ since }) => {
    const ago = timeAgo(since);
    if (!ago) return <span className="text-slate-400">—</span>;
    const old = Date.now() - new Date(since).getTime() > TWO_DAYS;
    return (
        <span className={`inline-flex items-center gap-1 whitespace-nowrap ${old ? "font-semibold text-amber-700" : "text-slate-600"}`}>
            {old && <Clock size={13} />}
            {ago.replace(" ago", "")}
        </span>
    );
};

const InboxPage = () => {
    const [params, setParams] = useSearchParams();
    const tab = params.get("tab") === "reviewed" ? "reviewed" : "waiting";
    const pending = tab === "waiting";
    const [page, setPage] = useState(0);
    const [rejecting, setRejecting] = useState(null);

    const inbox = useDocumentInbox(pending ? page : 0, PAGE_SIZE);
    const history = useDocumentHistory(pending ? 0 : page, PAGE_SIZE);
    const source = pending ? inbox : history;
    const list = source.content;
    const { onApprove, onReject, loading: deciding } = useSignDocumentAction();
    useDocumentsChanged(() => {
        inbox.refresh();
        history.refresh();
    });

    const openId = params.get("doc");
    const openIndex = list.findIndex((d) => String(d.documentId) === openId);
    const open = openIndex >= 0 ? list[openIndex] : null;

    const setOpen = useCallback(
        (id) =>
            setParams(
                (p) => {
                    const next = new URLSearchParams(p);
                    id == null ? next.delete("doc") : next.set("doc", id);
                    return next;
                },
                { replace: true }
            ),
        [setParams]
    );

    const changeTab = (value) => {
        setPage(0);
        setParams(value === "reviewed" ? { tab: "reviewed" } : {});
    };

    const afterDecision = useCallback(
        (doc) => {
            // Keep the panel moving through the queue: open the next document, if any.
            if (open && open.documentId === doc.documentId) {
                const next = list[openIndex + 1] ?? list[openIndex - 1];
                setOpen(next?.documentId ?? null);
            }
            notifyDocumentsChanged(); // refreshes this page, Home and the sidebar count
        },
        [open, openIndex, list, setOpen]
    );

    const approve = useCallback(
        async (doc) => {
            if (await onApprove(doc.documentId)) {
                toast.success(`“${doc.title}” approved`);
                afterDecision(doc);
            }
        },
        [onApprove, afterDecision]
    );

    const confirmReject = async () => {
        const doc = rejecting;
        if (await onReject(doc.documentId)) {
            toast.success(`“${doc.title}” rejected`);
            setRejecting(null);
            afterDecision(doc);
        }
    };

    const count = (hook) => (hook.error || (hook.loading && !hook.data) ? undefined : hook.totalElements);

    return (
        <Page
            title="To approve"
            description={
                source.loading && !source.data
                    ? "Loading…"
                    : source.error
                      ? "Your inbox couldn't be loaded."
                      : pending
                    ? inbox.totalElements
                        ? `${inbox.totalElements} document${inbox.totalElements === 1 ? " is" : "s are"} waiting for your decision.`
                        : "Documents routed to you for approval show up here."
                    : "Documents you've already approved or rejected."
            }
            actions={
                <Segmented
                    label="Inbox lists"
                    value={tab}
                    onChange={changeTab}
                    options={[
                        { value: "waiting", label: "Waiting", icon: Inbox, count: count(inbox) },
                        { value: "reviewed", label: "Reviewed", icon: History, count: count(history) },
                    ]}
                />
            }
        >
            <Card className="overflow-hidden">
                {source.loading && !list.length ? (
                    <Loading label="Loading your inbox…" />
                ) : source.error ? (
                    <LoadError error={source.error} what={pending ? "your inbox" : "your reviewed documents"} onRetry={source.refresh} />
                ) : list.length === 0 ? (
                    pending ? (
                        <EmptyState icon={CheckCircle2} title="You're all caught up">New approval requests will show up here.</EmptyState>
                    ) : (
                        <EmptyState icon={History} title="Nothing reviewed yet">Documents you approve or reject will be listed here.</EmptyState>
                    )
                ) : (
                    <table className="w-full border-collapse">
                        <thead>
                            <tr>
                                <Th>Document</Th>
                                <Th className="hidden md:table-cell">From</Th>
                                <Th>{pending ? "Waiting" : "Decision"}</Th>
                                <Th className="w-[1%]">
                                    <span className="sr-only">Actions</span>
                                </Th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map((doc) => (
                                <tr
                                    key={doc.documentId}
                                    tabIndex={0}
                                    onClick={() => setOpen(doc.documentId)}
                                    onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && setOpen(doc.documentId)}
                                    aria-label={`Open ${doc.title}`}
                                    className={`group cursor-pointer transition-colors focus-visible:ring-inset ${open?.documentId === doc.documentId ? "bg-indigo-50/70" : "hover:bg-slate-50"}`}
                                >
                                    <td className="px-4 py-3.5 border-b border-slate-100">
                                        <div className="font-semibold group-hover:text-indigo-700">{doc.title}</div>
                                        <div className="text-[12.5px] text-slate-400">
                                            {doc.currentVersion}
                                            {doc.uploadedDateTime && ` · Uploaded ${formatDate(doc.uploadedDateTime)}`}
                                        </div>
                                    </td>
                                    <td className="hidden md:table-cell px-4 py-3.5 border-b border-slate-100 text-slate-600">
                                        <Person name={doc.uploadedByEmployee} size="sm" />
                                    </td>
                                    <td className="px-4 py-3.5 border-b border-slate-100">{pending ? <Waiting since={doc.uploadedDateTime} /> : <StatusBadge status={doc.documentStatus} />}</td>
                                    <td className="px-4 py-3.5 border-b border-slate-100">
                                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                                            {pending && (
                                                <>
                                                    <Button size="sm" variant="approve" icon={Check} disabled={deciding} onClick={() => approve(doc)}>
                                                        Approve
                                                    </Button>
                                                    <Button size="sm" variant="reject" disabled={deciding} onClick={() => setRejecting(doc)}>
                                                        Reject
                                                    </Button>
                                                </>
                                            )}
                                            <button
                                                type="button"
                                                aria-label={`Review ${doc.title}`}
                                                onClick={() => setOpen(doc.documentId)}
                                                className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                <Pagination page={page} totalPages={source.totalPages} onChange={setPage} />
            </Card>
            {list.length > 0 && <p className="mt-3 text-[12.5px] text-slate-400">Click a document to see its details, activity and preview.</p>}

            {open && (
                <ReviewPanel
                    doc={open}
                    pending={pending}
                    position={openIndex + 1}
                    total={list.length}
                    deciding={deciding}
                    onClose={() => setOpen(null)}
                    onPrev={openIndex > 0 ? () => setOpen(list[openIndex - 1].documentId) : undefined}
                    onNext={openIndex < list.length - 1 ? () => setOpen(list[openIndex + 1].documentId) : undefined}
                    onApprove={approve}
                    onReject={setRejecting}
                />
            )}

            <Modal
                open={!!rejecting}
                onClose={() => !deciding && setRejecting(null)}
                title={`Reject “${rejecting?.title}”?`}
                description={`${rejecting?.uploadedByEmployee ?? "The uploader"} will see it as rejected. You can't undo this.`}
                width="max-w-[440px]"
                footer={
                    <>
                        <Button variant="ghost" disabled={deciding} onClick={() => setRejecting(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" icon={X} loading={deciding} onClick={confirmReject}>
                            Reject document
                        </Button>
                    </>
                }
            >
                <p className="text-slate-600">If only something small needs fixing, ask the uploader to edit the document instead.</p>
            </Modal>
        </Page>
    );
};

export default InboxPage;
