import { Link, useNavigate } from "react-router";
import { CheckCircle2, ChevronRight, Clock, FileText, Inbox, Plus, Route, Upload, XCircle } from "lucide-react";
import Page from "../../components/Page";
import Card, { CardHeader } from "../../components/Card";
import Button from "../../components/Button";
import StatusBadge from "../../components/StatusBadge";
import { Person } from "../../components/Avatar";
import { EmptyState, LoadError, Loading, ProgressSteps, Spinner } from "../../components/Feedback";
import useAuth from "../../../hooks/useAuth";
import useDocumentInbox from "../../../hooks/documentHooks/useDocumentInbox";
import useDocumentHistory from "../../../hooks/documentHooks/useDocumentHistory";
import useDocumentUploads from "../../../hooks/documentHooks/useDocumentUploads";
import useAutoRefresh from "../../../hooks/useAutoRefresh";
import useDocumentsChanged from "../../../hooks/useDocumentsChanged";
import { useAppShell } from "../../../contexts/appShellContext";
import { routeProgress, timeAgo } from "../../../utils/documents";

const greeting = () => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
};

const Stat = ({ label, value, hint, hintTone = "text-slate-400", icon: Icon, iconClass, to, loading, error }) => {
    const body = (
        <>
            <div className="flex items-center justify-between text-[13px] font-medium text-slate-600">
                {label}
                <span className={`grid place-items-center w-[30px] h-[30px] rounded-lg ${iconClass}`}>
                    <Icon size={16} />
                </span>
            </div>
            {loading ? (
                <Spinner size={24} className="my-0.5" />
            ) : (
                <div className={`text-[28px] font-bold leading-none tracking-tight ${error ? "text-slate-300" : ""}`}>{error ? "—" : value}</div>
            )}
            <div className={`text-[12.5px] ${error ? "text-rose-600" : loading ? "text-slate-400" : hintTone}`}>{loading ? "Loading…" : error ? "Failed to load" : hint}</div>
        </>
    );
    const className = "flex flex-col gap-2.5 p-4 bg-white border border-slate-200 rounded-xl shadow-card";
    return to ? (
        <Link to={to} className={`${className} transition hover:shadow-raised hover:-translate-y-px`}>
            {body}
        </Link>
    ) : (
        <div className={className}>{body}</div>
    );
};

const Row = ({ children }) => <div className="flex items-center gap-3 px-[18px] py-3 border-t border-slate-100 transition-colors hover:bg-slate-50/70">{children}</div>;

const FileIcon = ({ tone = "indigo" }) => (
    <span className={`grid place-items-center w-9 h-9 shrink-0 rounded-[9px] ${tone === "amber" ? "bg-amber-100 text-amber-700" : "bg-indigo-50 text-indigo-600"}`}>
        <FileText size={18} />
    </span>
);

const HomePage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { canApprove, openNewDocument } = useAppShell();

    // Regular employees can't approve, so the inbox/history calls are skipped for them.
    const inbox = useDocumentInbox(0, 5, canApprove);
    const history = useDocumentHistory(0, 5, canApprove);
    const uploads = useDocumentUploads(0, 50);
    useDocumentsChanged(() => {
        inbox.refresh();
        history.refresh();
        uploads.refresh();
    });
    useAutoRefresh(() => {
        inbox.refresh({ silent: true });
        history.refresh({ silent: true });
        uploads.refresh({ silent: true });
    });

    const mine = uploads.content;
    const inProgress = mine.filter((d) => d.documentStatus === "ROUTED" || d.documentStatus === "FAILED_ROUTING");
    const needsRouting = mine.filter((d) => d.documentStatus === "FAILED_ROUTING").length;
    const approved = mine.filter((d) => d.documentStatus === "APPROVED").length;
    const rejected = mine.filter((d) => d.documentStatus === "REJECTED").length;
    const waiting = inbox.totalElements;

    const loadingAny = uploads.loading || (canApprove && inbox.loading);
    const failed = uploads.error || inbox.error || history.error;
    const lead = loadingAny
        ? "Loading your documents…"
        : failed
          ? "Some of your data couldn't be loaded. Details are below."
          : canApprove
        ? waiting > 0
            ? <>You have <b>{waiting} document{waiting === 1 ? "" : "s"}</b> waiting for your approval.</>
            : "Nothing is waiting for your approval right now."
        : inProgress.length > 0
          ? <>You have <b>{inProgress.length} document{inProgress.length === 1 ? "" : "s"}</b> moving through approval.</>
          : "Upload a document to send it for approval.";

    return (
        <Page
            title={`${greeting()}, ${user?.firstName ?? "there"}`}
            description={lead}
            actions={
                <>
                    {canApprove && (
                        <Button as={Link} to="/inbox" icon={Inbox}>
                            Open inbox
                        </Button>
                    )}
                    <Button variant="primary" icon={Plus} onClick={openNewDocument}>
                        New document
                    </Button>
                </>
            }
        >
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                {canApprove ? (
                    <Stat label="Waiting for you" value={waiting} hint="Oldest first in your inbox" icon={Clock} iconClass="bg-amber-100 text-amber-700" to="/inbox" loading={inbox.loading} error={inbox.error} />
                ) : (
                    <Stat label="Your uploads" value={uploads.totalElements} hint="All time" icon={Upload} iconClass="bg-indigo-50 text-indigo-600" to="/documents" loading={uploads.loading} error={uploads.error} />
                )}
                <Stat
                    label="Your documents in progress"
                    value={inProgress.length}
                    hint={needsRouting ? `${needsRouting} need${needsRouting === 1 ? "s" : ""} a department` : "Waiting on approvers"}
                    hintTone={needsRouting ? "text-orange-700 font-semibold" : undefined}
                    icon={Route}
                    iconClass="bg-violet-100 text-violet-800"
                    to="/documents"
                    loading={uploads.loading}
                    error={uploads.error}
                />
                <Stat label="Your approved documents" value={approved} hint="From your uploads" icon={CheckCircle2} iconClass="bg-emerald-100 text-emerald-700" loading={uploads.loading} error={uploads.error} />
                {canApprove ? (
                    <Stat label="Reviewed by you" value={history.totalElements} hint="Approved or rejected" icon={CheckCircle2} iconClass="bg-indigo-50 text-indigo-600" to="/inbox?tab=reviewed" loading={history.loading} error={history.error} />
                ) : (
                    <Stat label="Your rejected documents" value={rejected} hint="Edit and resubmit them" icon={XCircle} iconClass="bg-rose-100 text-rose-700" loading={uploads.loading} error={uploads.error} />
                )}
            </div>

            <div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
                <div className="flex flex-col gap-5 min-w-0">
                    {canApprove && (
                        <Card>
                            <CardHeader title="Waiting for your approval">
                                <Link to="/inbox" className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline">
                                    View all <ChevronRight size={14} />
                                </Link>
                            </CardHeader>
                            {inbox.loading ? (
                                <Loading compact />
                            ) : inbox.error ? (
                                <LoadError compact error={inbox.error} what="your inbox" onRetry={inbox.refresh} />
                            ) : inbox.content.length === 0 ? (
                                <EmptyState icon={CheckCircle2} title="You're all caught up" className="border-t border-slate-100 py-8">
                                    New approval requests will show up here.
                                </EmptyState>
                            ) : (
                                inbox.content.slice(0, 5).map((doc) => (
                                    <Row key={doc.documentId}>
                                        <FileIcon tone="amber" />
                                        <div className="flex-1 min-w-0">
                                            <div className="truncate font-semibold">{doc.title}</div>
                                            <div className="flex items-center gap-1.5 text-[12.5px] text-slate-400">
                                                <Person name={doc.uploadedByEmployee} />
                                                <span>· {doc.currentVersion}</span>
                                            </div>
                                        </div>
                                        {timeAgo(doc.uploadedDateTime) && (
                                            <span className="hidden sm:inline-flex items-center gap-1 text-[12.5px] font-semibold text-amber-700">
                                                <Clock size={14} /> {timeAgo(doc.uploadedDateTime)}
                                            </span>
                                        )}
                                        <Button size="sm" onClick={() => navigate(`/inbox?doc=${doc.documentId}`)}>
                                            Review
                                        </Button>
                                    </Row>
                                ))
                            )}
                        </Card>
                    )}

                    <Card>
                        <CardHeader title="Your documents in progress">
                            <Link to="/documents" className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline">
                                All documents <ChevronRight size={14} />
                            </Link>
                        </CardHeader>
                        {uploads.loading ? (
                            <Loading compact />
                        ) : uploads.error ? (
                            <LoadError compact error={uploads.error} what="your documents" onRetry={uploads.refresh} />
                        ) : inProgress.length === 0 ? (
                            <EmptyState icon={Upload} title="Nothing in progress" className="border-t border-slate-100 py-8" action={<Button icon={Plus} onClick={openNewDocument}>New document</Button>}>
                                Documents you send for approval are tracked here until they're decided.
                            </EmptyState>
                        ) : (
                            inProgress.slice(0, 6).map((doc) => (
                                <Row key={doc.documentId}>
                                    <FileIcon />
                                    <div className="flex-1 min-w-0">
                                        <Link to={`/documents/${doc.documentId}`} className="block truncate font-semibold hover:text-indigo-700">
                                            {doc.title}
                                        </Link>
                                        <div className="text-[12.5px] text-slate-400">{doc.currentVersion}</div>
                                    </div>
                                    <div className="hidden lg:block w-[150px]">
                                        <ProgressSteps
                                            value={routeProgress(doc.documentStatus)}
                                            tone={doc.documentStatus === "FAILED_ROUTING" ? "amber" : "indigo"}
                                            label={
                                                doc.documentStatus === "FAILED_ROUTING"
                                                    ? "Pick a department"
                                                    : doc.routedToEmployees?.length
                                                      ? `With ${doc.routedToEmployees[0]}${doc.routedToEmployees.length > 1 ? ` +${doc.routedToEmployees.length - 1}` : ""}`
                                                      : "Routed"
                                            }
                                        />
                                    </div>
                                    <StatusBadge status={doc.documentStatus} />
                                </Row>
                            ))
                        )}
                    </Card>
                </div>

                <div className="flex flex-col gap-5">
                    {canApprove && (
                        <Card>
                            <CardHeader title="Recently reviewed by you" />
                            {history.loading ? (
                                <Loading compact />
                            ) : history.error ? (
                                <LoadError compact error={history.error} what="your reviews" onRetry={history.refresh} />
                            ) : history.content.length === 0 ? (
                                <p className="px-[18px] pb-4 text-slate-400">Documents you approve or reject show up here.</p>
                            ) : (
                                <ul className="px-[18px] pb-3">
                                    {history.content.slice(0, 5).map((doc) => (
                                        <li key={doc.documentId} className="flex items-center gap-3 py-2.5 border-t border-slate-100 first:border-0">
                                            <Link to={`/documents/${doc.documentId}`} className="flex-1 min-w-0 truncate font-medium hover:text-indigo-700">
                                                {doc.title}
                                            </Link>
                                            <StatusBadge status={doc.documentStatus} />
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    )}
                    <Card>
                        <CardHeader title="Quick upload" />
                        <button
                            type="button"
                            onClick={openNewDocument}
                            className="flex flex-col items-center gap-2 w-[calc(100%-36px)] mx-[18px] mb-[18px] px-4 py-6 rounded-xl border-[1.5px] border-dashed border-slate-300 text-center transition-colors hover:border-indigo-500 hover:bg-indigo-50"
                        >
                            <span className="grid place-items-center w-10 h-10 rounded-[10px] bg-indigo-50 text-indigo-600">
                                <Upload size={20} />
                            </span>
                            <b className="font-semibold">Upload a PDF</b>
                            <small className="text-[12.5px] text-slate-400">Flowdesk routes it to the right department</small>
                        </button>
                    </Card>
                </div>
            </div>
        </Page>
    );
};

export default HomePage;
