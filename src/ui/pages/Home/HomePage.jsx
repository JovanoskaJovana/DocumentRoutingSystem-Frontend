import { Link } from "react-router";
import { ArrowRight, Folder, Inbox, Plus, Send } from "lucide-react";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import { LoadError, Loading } from "../../components/Feedback";
import StatusBadge, { Tag } from "../../components/StatusBadge";
import FileDrop from "../../NewDocument/FileDrop";
import Steps from "../../NewDocument/Steps";
import useAuth from "../../../hooks/useAuth";
import { useDepartmentList, useMyOpenDocuments, useToApprove } from "../../../hooks/documentHooks/useDocumentList";
import useUpdates from "../../../hooks/documentHooks/useUpdates";
import useKeepFresh from "../../../hooks/useKeepFresh";
import useMediaQuery from "../../../hooks/useMediaQuery";
import useRowsThatFit from "../../../hooks/useRowsThatFit";
import { useAppShell } from "../../../contexts/appShellContext";
import { age, STATUS } from "../../../utils/documents";

const ROWS = 3;
const UPDATES = 12; // at most; only as many as fit are shown
const UPDATE_HEIGHT = 52;
const LOW_UPDATE_HEIGHT = 44; // in a low window, the same as `low:` in tailwind.config.js

const greeting = () => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
};

const today = () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const colors = {
    violet: { icon: "bg-[#E8E8FC] text-indigo-700", number: "text-indigo-700" },
    orange: { icon: "bg-peach text-peach-ink", number: "text-peach-ink" },
    green: { icon: "bg-[#DDF1EC] text-teal-800", number: "text-teal-800" },
};

const panel = "flex flex-col bg-white border border-line rounded-xl overflow-hidden";
const columnTitles = "bg-[#FAFBFC] border-y border-line text-[13px] font-semibold text-soft";

// The first sentence of the page: what is there to do.
const summary = (toApprove, mine) => {
    const waiting = toApprove.total === 1 ? "1 document is waiting for you" : `${toApprove.total} documents are waiting for you`;
    const needDepartment = mine.content.some((doc) => doc.documentStatus === STATUS.FAILED_ROUTING);
    if (toApprove.loaded && toApprove.total > 0) return `${waiting}.`;
    if (mine.loaded && needDepartment) return "Some of your documents need a department.";
    return null;
};

// One tile answers one question: a number, and the few documents that matter most. The list has the rest.
const Tile = ({ to, icon: Icon, color, title, meaning, factTitle, list, documents, detail, fact, empty }) => (
    <section aria-label={title} className={panel}>
        <header className="flex items-center gap-3 h-[76px] low:h-[60px] px-5">
            <span className={`grid place-items-center w-10 h-10 shrink-0 rounded-[10px] ${colors[color].icon}`}>
                <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
                <h2 className="truncate text-[17px] max-[1400px]:text-[15px] font-semibold leading-snug">{title}</h2>
                <p className="text-[13px] text-soft">{meaning}</p>
            </div>
            {/* "—" means "we don't know". A 0 would say "nothing is waiting". */}
            <b className={`text-[30px] leading-none font-bold tabular-nums ${colors[color].number}`}>{list.loaded ? list.total : "—"}</b>
        </header>
        <div className={`flex justify-between px-5 py-1.5 low:py-1 ${columnTitles}`} aria-hidden="true">
            <span>Document</span>
            <span>{factTitle}</span>
        </div>
        {/* A message stands in the middle of the space that the rows leave empty. */}
        <div className={`flex-1 min-h-[180px] low:min-h-[150px] very-low:min-h-[100px] ${documents.length && list.loaded ? "" : "grid place-content-center"}`}>
            {list.error && !list.loaded ? (
                <LoadError compact error={list.error} what="this list" onRetry={list.refresh} />
            ) : !list.loaded ? (
                <Loading compact />
            ) : documents.length === 0 ? (
                <p className="px-5 text-center text-soft">{empty}</p>
            ) : (
                <ul>
                    {documents.map((doc) => (
                        <li key={doc.documentId} className="border-b border-line last:border-0 very-low:[&:nth-child(2)]:border-0 very-low:[&:nth-child(n+3)]:hidden">
                            <Link to={`${to}/${doc.documentId}`} className="flex items-center justify-between gap-4 h-[59px] low:h-[49px] px-5 low:leading-snug transition-colors hover:bg-canvas focus-visible:ring-inset">
                                <span className="min-w-0">
                                    <span className="block truncate font-semibold">{doc.title}</span>
                                    <span className="block truncate text-[13px] text-soft">{detail(doc)}</span>
                                </span>
                                <span className="shrink-0 text-[13px] text-soft">{fact(doc)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
        <Link
            to={to}
            aria-label={`View all: ${title}`}
            className="flex items-center justify-between h-11 low:h-9 px-5 border-t border-line font-semibold text-indigo-700 transition-colors hover:bg-tint focus-visible:ring-inset"
        >
            View all
            <ArrowRight size={17} aria-hidden="true" />
        </Link>
    </section>
);

const HAPPENED = {
    APPROVED: { tone: "green", text: () => "Approved" },
    REJECTED: { tone: "red", text: () => "Rejected" },
    EDITED: { tone: "violet", text: (update) => `New version ${update.versionNumber}` },
};

// On a phone a row has two lines. On a bigger screen the same parts stand in columns.
const updateColumns = "md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_130px_90px] md:gap-4";

// What other people did while this person was away.
// The panel takes the height that the window leaves, never less than three or four rows. It doesn't depend on the updates,
// so the page doesn't jump when they arrive or fail.
const RecentUpdates = ({ updates, error, refresh, className = "" }) => {
    const low = useMediaQuery("(max-height: 850px)");
    const [space, fitting] = useRowsThatFit(low ? LOW_UPDATE_HEIGHT : UPDATE_HEIGHT, low ? 3 : 4);
    const phone = !useMediaQuery("(min-width: 768px)");
    return (
        <section aria-labelledby="updates" className={`${panel} ${className}`}>
            <header className="flex flex-col justify-center shrink-0 h-[76px] low:h-[56px] px-5 low:leading-snug">
                <h2 id="updates" className="text-[17px] font-semibold">
                    Recent updates
                </h2>
                <p className="text-[13px] text-soft">Decisions and new versions from other people</p>
            </header>
            <div className={`max-md:hidden px-5 py-1.5 low:py-1 ${columnTitles} ${updateColumns}`} aria-hidden="true">
                <span>Person</span>
                <span>Document</span>
                <span>Status</span>
                <span className="text-right">When</span>
            </div>
            <div ref={space} className={`relative flex-1 min-h-[208px] low:min-h-[132px] max-md:border-t border-line ${updates?.length ? "" : "grid place-content-center"}`}>
                {!updates && !error ? (
                    <Loading compact />
                ) : !updates ? (
                    <LoadError compact error={error} what="the updates" onRetry={refresh} />
                ) : updates.length === 0 ? (
                    <p className="px-5 text-center text-soft">Decisions and changes by other people will be listed here.</p>
                ) : (
                    <ul className="md:absolute md:inset-0 flex flex-col">
                        {updates.slice(0, phone ? ROWS : fitting).map((update) => {
                            const name = `${update.employeeFirstName} ${update.employeeLastName}`;
                            const happened = HAPPENED[update.actionType];
                            return (
                                <li key={update.actionId} className="flex-1 md:max-h-[60px] border-b border-line last:border-0">
                                    <Link
                                        to={`/documents/${update.documentId}`}
                                        className={`flex flex-wrap items-center gap-x-3 gap-y-1 h-full px-5 max-md:py-3 transition-colors hover:bg-canvas focus-visible:ring-inset ${updateColumns}`}
                                    >
                                        <span className="flex items-center gap-3 min-w-0 max-md:flex-1">
                                            <Avatar name={name} size="md" />
                                            <span className="truncate">{name}</span>
                                        </span>
                                        <span className="truncate font-semibold max-md:order-3 max-md:basis-full">{update.title}</span>
                                        <span>{happened && <Tag tone={happened.tone}>{happened.text(update)}</Tag>}</span>
                                        <span className="text-[13px] text-soft md:text-right">{age(update.dateTime).label}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </section>
    );
};

// Sending starts right here: the PDF is step 1, and the dialog continues with step 2.
const NewDocumentPanel = ({ onFile, className = "" }) => (
    <section aria-labelledby="new-document" className={`${panel} ${className}`}>
        <header className="flex flex-col justify-center shrink-0 h-[77px] low:h-[57px] px-5 low:leading-snug border-b border-line">
            <h2 id="new-document" className="text-[17px] font-semibold">
                Upload a document
            </h2>
            <p className="text-[13px] text-soft">Send a PDF for approval in three steps</p>
        </header>
        <div className="flex flex-col flex-1 gap-4 low:gap-3 p-5 low:px-4 low:py-3">
            <Steps current={1} />
            {/* In a low window there is no space for the icon. */}
            <FileDrop className="flex-1 low:py-1.5 very-low:[&>span:first-of-type]:hidden" onFile={onFile} />
        </div>
    </section>
);

const names = ([first, ...others]) => (others.length ? `${first} and ${others.length} more` : first);

const myDetail = (doc) => {
    if (doc.documentStatus === STATUS.FAILED_ROUTING) return `Uploaded ${age(doc.uploadedDateTime).sentence}`;
    return doc.routedToEmployees?.length ? `Waiting for ${names(doc.routedToEmployees)}` : "Nobody in the department can approve it";
};

const HomePage = () => {
    const { user } = useAuth();
    const { canApprove, openNewDocument } = useAppShell();
    const toApprove = useToApprove(canApprove);
    const mine = useMyOpenDocuments(ROWS);
    const department = useDepartmentList({ size: 20 });
    const updates = useUpdates(UPDATES);
    useKeepFresh(toApprove, mine, department, updates);

    // What waits for this person is already in "To approve", so it isn't repeated here.
    const waitingIds = new Set(toApprove.content.map((doc) => doc.documentId));
    const forOthers = department.content.filter((doc) => !waitingIds.has(doc.documentId));
    const toDo = summary(toApprove, mine);

    return (
        <div className="page low:py-5 flex flex-col min-h-full max-w-[1800px] mx-auto">
            <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-6 low:mb-4">
                <div>
                    <h1 className="text-[28px] low:text-2xl leading-tight font-bold tracking-tight">
                        {greeting()}, {user?.firstName ?? "there"}
                    </h1>
                    <p className="text-soft">
                        {today()}
                        {toDo && <>. <b className="font-semibold text-ink">{toDo}</b></>}
                    </p>
                </div>
                {/* On a wide screen the panel below does this. */}
                <Button size="lg" variant="primary" icon={Plus} className="min-[1240px]:hidden" onClick={() => openNewDocument()}>
                    Upload a document
                </Button>
            </header>

            <div className={`grid gap-5 low:gap-4 ${canApprove ? "min-[1240px]:grid-cols-3" : "min-[900px]:grid-cols-2"}`}>
                {canApprove && (
                    <Tile
                        to="/to-approve"
                        icon={Inbox}
                        color="violet"
                        title="To approve"
                        meaning="waiting for you"
                        factTitle="Sent"
                        list={toApprove}
                        documents={toApprove.content.slice(0, ROWS)}
                        detail={(doc) => `From ${doc.uploadedByEmployee}`}
                        fact={(doc) => {
                            const { label, sentence, long } = age(doc.uploadedDateTime);
                            return long ? <Tag tone="orange">{sentence}</Tag> : label === "Today" || label === "Yesterday" ? label : sentence;
                        }}
                        empty="Nothing to approve"
                    />
                )}
                <Tile
                    to="/my-documents"
                    icon={Send}
                    color="orange"
                    title="My documents"
                    meaning="in progress"
                    factTitle="Status"
                    list={mine}
                    documents={mine.content.slice(0, ROWS)}
                    detail={myDetail}
                    fact={(doc) => <StatusBadge document={doc} />}
                    empty="Nothing in progress"
                />
                <Tile
                    to="/department-documents"
                    icon={Folder}
                    color="green"
                    title="Department documents"
                    meaning="in total"
                    factTitle="Status"
                    list={department}
                    documents={forOthers.slice(0, ROWS)}
                    detail={(doc) => `From ${doc.uploadedByEmployee}, ${age(doc.uploadedDateTime).sentence}`}
                    fact={(doc) => <StatusBadge document={doc} />}
                    empty={department.total > 0 ? "They are all waiting for you" : "No documents yet"}
                />
            </div>

            <div className={`grid flex-1 gap-5 low:gap-4 mt-5 low:mt-4 ${canApprove ? "min-[1240px]:grid-cols-3" : "min-[1240px]:grid-cols-2"}`}>
                <RecentUpdates {...updates} className={canApprove ? "min-[1240px]:col-span-2" : ""} />
                <NewDocumentPanel onFile={openNewDocument} className="max-[1239px]:hidden" />
            </div>
        </div>
    );
};

export default HomePage;
