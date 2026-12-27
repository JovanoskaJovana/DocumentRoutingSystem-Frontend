import Avatar from "../../components/Avatar";
import { formatDate, isDecided, STATUS } from "../../../utils/documents";

const names = ([first, ...others]) => (others.length ? `${first} and ${others.length} more` : first);

const Fact = ({ label, title, warning, children }) => (
    <div className="flex flex-col justify-center min-w-0 px-4 md:px-6 max-md:py-2.5 border-line md:border-l first:border-l-0 max-md:even:border-l max-md:[&:nth-child(n+3)]:border-t">
        <dt className="text-[13px] text-soft">{label}</dt>
        <dd title={title} className={`flex items-center gap-2 min-w-0 font-semibold ${warning ? "text-peach-ink" : ""}`}>
            {children}
        </dd>
    </div>
);

// Who has to do something now, or who did it.
const Responsible = ({ doc, canDecide, decidedByMe, actions }) => {
    if (isDecided(doc.documentStatus)) {
        const decision = actions?.findLast((action) => action.actionType === doc.documentStatus);
        return <Fact label={doc.documentStatus === STATUS.APPROVED ? "Approved by" : "Rejected by"}>{decidedByMe ? "You" : (decision?.performedByEmployee ?? "—")}</Fact>;
    }
    if (doc.documentStatus !== STATUS.ROUTED) return <Fact label="Department" warning title="Not chosen yet"><span className="truncate">Not chosen yet</span></Fact>;

    const people = doc.routedToEmployees ?? [];
    if (people.length === 0) return <Fact label="Waiting for" warning title="Nobody can approve it"><span className="truncate">Nobody can approve it</span></Fact>;
    if (canDecide) return <Fact label="Waiting for" title={people.join(", ")}>{people.length > 1 ? `You and ${people.length - 1} more` : "You"}</Fact>;
    return <Fact label="Waiting for" title={people.join(", ")}><span className="truncate">{names(people)}</span></Fact>;
};

// The facts about a document in one row: who, when, which version, and who is next.
const DocumentFacts = ({ document: doc, isUploader, canDecide, decidedByMe, actions }) => (
    <dl className="grid grid-cols-2 md:grid-cols-4 shrink-0 md:h-[68px] bg-white border-b border-line">
        <Fact label="Sent by" title={doc.uploadedByEmployee}>
            <Avatar name={doc.uploadedByEmployee} size="xs" />
            <span className="truncate">{isUploader ? "You" : doc.uploadedByEmployee}</span>
        </Fact>
        <Fact label="Sent on" title={formatDate(doc.uploadedDateTime, true)}>
            <span className="truncate">{formatDate(doc.uploadedDateTime)}</span>
        </Fact>
        <Fact label="Version">{doc.currentVersion?.replace(/^v/, "") ?? "—"}</Fact>
        <Responsible doc={doc} canDecide={canDecide} decidedByMe={decidedByMe} actions={actions} />
    </dl>
);

export default DocumentFacts;
