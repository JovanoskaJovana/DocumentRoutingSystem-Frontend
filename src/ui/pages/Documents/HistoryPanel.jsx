import { Check, Download, History, PanelRightClose, Send, Sparkles, TriangleAlert, Upload, X } from "lucide-react";
import Button from "../../components/Button";
import { LoadError, Loading } from "../../components/Feedback";
import useDownloadDocument from "../../../hooks/documentDownloadHooks/useDownloadDocument";
import { formatDate } from "../../../utils/documents";

const orange = "bg-peach text-peach-ink";
const violet = "bg-[#E8E8FC] text-indigo-700";

const number = (version) => version?.replace(/^v/, "");

// `who` steps start with the person's name: "Elena Stojan uploaded version 2".
const STEPS = {
    UPLOADED: { who: true, text: () => "uploaded the document", icon: Upload, color: violet },
    EDITED: { who: true, text: (action) => `uploaded version ${number(action.documentVersion)}`, icon: Upload, color: violet },
    APPROVED: { who: true, text: () => "approved the document", icon: Check, color: "bg-[#DDF1EC] text-teal-800" },
    REJECTED: { who: true, text: () => "rejected the document", icon: X, color: "bg-[#FBE6EA] text-rose-800" },
    ROUTED: { text: () => "Sent to the department", icon: Send, color: orange },
    AI_ROUTED: { text: () => "Sent to the department that AI suggested", icon: Send, color: orange },
    AI_ASKED: { text: () => "AI was asked for the department", icon: Sparkles, color: orange },
    FAILED_ROUTING: { text: () => "No department was found", icon: TriangleAlert, color: orange },
};

const list = (people) => (people.length < 2 ? people.join("") : `${people.slice(0, -1).join(", ")} and ${people.at(-1)}`);

const OldVersion = ({ document, version }) => {
    const { downloadDocument, loading } = useDownloadDocument();
    return (
        <Button size="sm" icon={Download} loading={loading} className="mt-2" onClick={() => downloadDocument(document.documentId, version.versionId, `${document.title} ${version.versionNumber}`)}>
            Download this version
        </Button>
    );
};

const Step = ({ action, document, versions }) => {
    const { who, text, icon: Icon, color } = STEPS[action.actionType];
    const makesVersion = action.actionType === "UPLOADED" || action.actionType === "EDITED";
    const version = makesVersion ? versions.find((v) => v.versionNumber === action.documentVersion) : null;

    return (
        <li className="group relative flex gap-3.5 pb-6 last:pb-2">
            <span className="absolute left-4 top-10 bottom-1.5 w-0.5 bg-line group-last:hidden" aria-hidden="true" />
            <span className={`grid place-items-center w-[34px] h-[34px] shrink-0 rounded-full ${color}`}>
                <Icon size={17} aria-hidden="true" />
            </span>
            <div className="min-w-0 pt-1">
                <p className="text-[15px] leading-snug">
                    {who ? <><b className="font-semibold">{action.performedByEmployee}</b> {text(action)}</> : <b className="font-semibold">{text(action)}</b>}
                </p>
                {action.actionType === "EDITED" && version?.changeNote && <p className="mt-2 px-3 py-2 rounded-lg bg-peach text-[#5F2A0C] break-words">{version.changeNote}</p>}
                <time className="block mt-1 text-[13px] text-soft">{formatDate(action.dateTime, true)}</time>
                {version && version.versionNumber !== document.currentVersion && <OldVersion document={document} version={version} />}
            </div>
        </li>
    );
};

// A side panel with one button. The button stays in the same place, open or closed, and says what it does.
// Closed, the panel is a narrow strip. In a small window it opens over the document, because there is no space next to it.
const HistoryPanel = ({ document, actions, versions, open, onToggle }) => {
    // The backend sends the oldest first. People want to know what happened last.
    // Who opened the document isn't a step, so it is one line at the end.
    const steps = (actions.data ?? []).filter((action) => STEPS[action.actionType]).toReversed();
    const readers = [...new Set((actions.data ?? []).filter((action) => action.actionType === "DOWNLOADED").map((action) => action.performedByEmployee))];
    const ToggleIcon = open ? PanelRightClose : History;

    return (
        // The outer box changes its width at once, so the PDF is drawn again only one time. Only the panel itself slides.
        <div className={`md:relative shrink-0 z-10 md:w-[76px] ${open ? "xl:w-[330px]" : ""}`}>
            <aside
                aria-label="History"
                className={`absolute inset-y-0 right-0 overflow-hidden bg-white border-l border-line transition-[width] duration-200 ease-out motion-reduce:transition-none ${
                    open ? "w-full md:w-[330px] max-xl:shadow-pop" : "w-[76px] max-md:hidden"
                }`}
            >
                <button
                    type="button"
                    aria-expanded={open}
                    aria-label={open ? "Hide history" : "Show history"}
                    onClick={onToggle}
                    className="absolute z-10 top-2 right-2 flex flex-col items-center justify-center gap-0.5 w-[59px] h-[54px] rounded-lg text-[13px] font-semibold text-indigo-700 transition-colors hover:bg-tint"
                >
                    <ToggleIcon size={20} strokeWidth={1.8} aria-hidden="true" />
                    {open ? "Hide" : "History"}
                </button>
                {open && (
                    <div className="flex flex-col w-full md:w-[329px] h-full">
                        <h3 className="shrink-0 pl-[22px] leading-[70px] text-[17px] font-semibold">History</h3>
                        <div className="flex-1 min-h-0 px-[22px] pt-1 overflow-y-auto">
                            {actions.error ? (
                                <LoadError compact className="py-10" error={actions.error} what="the history" onRetry={actions.refresh} />
                            ) : !actions.data ? (
                                <Loading />
                            ) : (
                                <ol>
                                    {steps.map((action) => (
                                        <Step key={action.actionId} action={action} document={document} versions={versions} />
                                    ))}
                                </ol>
                            )}
                        </div>
                        {readers.length > 0 && <p className="shrink-0 px-[22px] py-4 border-t border-line text-[13px] text-soft">Opened by {list(readers)}</p>}
                    </div>
                )}
            </aside>
        </div>
    );
};

export default HistoryPanel;
