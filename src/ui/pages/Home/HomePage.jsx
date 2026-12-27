import { useId } from "react";
import { Link } from "react-router";
import { CheckCircle2, Plus, Upload } from "lucide-react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import { EmptyState, LoadError, Loading } from "../../components/Feedback";
import useAuth from "../../../hooks/useAuth";
import useDocumentInbox from "../../../hooks/documentHooks/useDocumentInbox";
import useDocumentUploads from "../../../hooks/documentHooks/useDocumentUploads";
import useAutoRefresh from "../../../hooks/useAutoRefresh";
import useDocumentsChanged from "../../../hooks/useDocumentsChanged";
import { useAppShell } from "../../../contexts/appShellContext";
import { STATUS, waitingTime } from "../../../utils/documents";

const LIST_SIZE = 50;

const greeting = () => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
};

// "—" means "we don't know". A 0 would say "nothing is waiting".
const NumberTile = ({ source, value, one, many, color }) => (
    <div className={`px-5 py-4 rounded-[14px] ${color}`}>
        <p className="text-[32px] leading-tight font-bold">{source.data ? value : "—"}</p>
        <p className="mt-0.5 text-[15px] font-medium">{source.data && value === 1 ? one : many}</p>
    </div>
);

// The list scrolls inside the panel, the page doesn't.
const Panel = ({ title, source, what, empty, children }) => {
    const id = useId();
    // Shown in the middle of the panel when there is no list to show.
    const message = source.loading ? <Loading /> : source.error ? <LoadError error={source.error} what={what} onRetry={source.refresh} /> : empty;
    return (
        <section aria-labelledby={id} className="flex flex-col min-h-0 overflow-hidden bg-white border border-indigo-100 rounded-[14px]">
            <h2 id={id} className="px-5 py-[18px] text-[17px] font-semibold">
                {title}
            </h2>
            <div tabIndex={0} role="region" aria-labelledby={id} className="flex flex-col flex-1 min-h-0 max-md:max-h-[420px] overflow-y-auto focus-visible:ring-inset">
                {message ? <div className="m-auto">{message}</div> : children}
            </div>
        </section>
    );
};

const Row = ({ badge, title, detail, action, highlight = false }) => (
    <li className={`flex items-center justify-between gap-4 min-h-[68px] px-5 py-3 border-t border-slate-100 ${highlight ? "bg-[#F6E7DB]" : ""}`}>
        <div className="flex items-center gap-3.5 min-w-0">
            {badge}
            <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{title}</p>
                <p className={`truncate text-sm ${highlight ? "font-medium text-orange-800" : "text-slate-600"}`}>{detail}</p>
            </div>
        </div>
        {action}
    </li>
);

const ToApproveRow = ({ doc }) => {
    const waiting = waitingTime(doc.uploadedDateTime);
    return (
        <Row
            badge={<Avatar name={doc.uploadedByEmployee} size="lg" />}
            title={doc.title}
            detail={
                <>
                    {doc.uploadedByEmployee}
                    {waiting && <>, <span className={waiting.long ? "font-semibold text-amber-700" : ""}>{waiting.label}</span></>}
                </>
            }
            action={
                <Button as={Link} size="lg" to={`/to-approve?doc=${doc.documentId}`} aria-label={`Review ${doc.title}`}>
                    Review
                </Button>
            }
        />
    );
};

const MyDocumentRow = ({ doc }) => {
    if (doc.documentStatus === STATUS.FAILED_ROUTING) {
        return (
            <Row
                highlight
                badge={<span aria-hidden="true" className="grid place-items-center w-[38px] h-[38px] shrink-0 rounded-full bg-white text-orange-800 text-lg font-bold">!</span>}
                title={doc.title}
                detail="Needs a department"
                action={
                    <Button as={Link} size="lg" variant="primary" to={`/documents/${doc.documentId}`} aria-label={`Choose a department for ${doc.title}`}>
                        Choose
                    </Button>
                }
            />
        );
    }
    const [first, ...others] = doc.routedToEmployees ?? [];
    return (
        <Row
            badge={<Avatar name={first} size="lg" />}
            title={doc.title}
            detail={first ? `Waiting for ${first}${others.length ? ` and ${others.length} more` : ""}` : "In review"}
            action={
                <Button as={Link} size="lg" to={`/documents/${doc.documentId}`} aria-label={`Open ${doc.title}`}>
                    Open
                </Button>
            }
        />
    );
};

const HomePage = () => {
    const { user } = useAuth();
    const { canApprove, openNewDocument } = useAppShell();

    // Regular employees can't approve, so we don't ask for their inbox.
    const inbox = useDocumentInbox(0, LIST_SIZE, canApprove);
    const uploads = useDocumentUploads(0, LIST_SIZE);
    useDocumentsChanged(() => {
        inbox.refresh();
        uploads.refresh();
    });
    useAutoRefresh(() => {
        inbox.refresh({ silent: true });
        uploads.refresh({ silent: true });
    });

    const needDepartment = uploads.content.filter((d) => d.documentStatus === STATUS.FAILED_ROUTING);
    const inReview = uploads.content.filter((d) => d.documentStatus === STATUS.ROUTED);
    const inProgress = [...needDepartment, ...inReview]; // what needs the person comes first

    return (
        <div className="flex flex-col gap-6 md:h-full px-5 lg:px-10 py-8">
            <h1 className="text-[28px] leading-tight font-bold tracking-tight">
                {greeting()}, {user?.firstName ?? "there"}
            </h1>

            <div className={`grid gap-4 ${canApprove ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                {canApprove && <NumberTile source={inbox} value={inbox.totalElements} one="waits for your approval" many="wait for your approval" color="bg-indigo-100 text-indigo-900" />}
                <NumberTile source={uploads} value={needDepartment.length} one="needs a department" many="need a department" color="bg-[#F6E7DB] text-orange-900" />
                <NumberTile source={uploads} value={inReview.length} one="of yours is in review" many="of yours are in review" color="bg-[#D5ECE8] text-teal-900" />
            </div>

            <div className={`grid gap-5 md:flex-1 md:min-h-0 md:auto-rows-[minmax(0,1fr)] ${canApprove ? "lg:grid-cols-2" : ""}`}>
                {canApprove && (
                    <Panel
                        title="To approve"
                        source={inbox}
                        what="the documents to approve"
                        empty={inbox.content.length === 0 ? <EmptyState icon={CheckCircle2} title="Nothing to approve">New documents will show up here.</EmptyState> : null}
                    >
                        <ul>{inbox.content.map((doc) => <ToApproveRow key={doc.documentId} doc={doc} />)}</ul>
                    </Panel>
                )}
                <Panel
                    title="My documents in progress"
                    source={uploads}
                    what="your documents"
                    empty={
                        inProgress.length === 0 ? (
                            <EmptyState icon={Upload} title="Nothing in progress" action={<Button size="lg" icon={Plus} onClick={openNewDocument}>New document</Button>}>
                                Documents you send stay here until someone decides.
                            </EmptyState>
                        ) : null
                    }
                >
                    <ul>{inProgress.map((doc) => <MyDocumentRow key={doc.documentId} doc={doc} />)}</ul>
                </Panel>
            </div>
        </div>
    );
};

export default HomePage;
