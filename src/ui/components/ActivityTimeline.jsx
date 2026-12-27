import { Check, Download, Pencil, Route, Upload, X, Circle } from "lucide-react";
import { formatDate } from "../../utils/documents";

const kinds = [
    { match: /APPROV/, icon: Check, className: "bg-emerald-100 text-emerald-700" },
    { match: /REJECT/, icon: X, className: "bg-rose-100 text-rose-700" },
    { match: /ROUT|^AI_/, icon: Route, className: "bg-violet-100 text-violet-800" },
    { match: /EDIT|UPDATE|VERSION/, icon: Pencil, className: "bg-indigo-50 text-indigo-600" },
    { match: /UPLOAD|CREATE/, icon: Upload, className: "bg-indigo-50 text-indigo-600" },
    { match: /DOWNLOAD/, icon: Download, className: "bg-slate-100 text-slate-600" },
];

const kindOf = (type = "") => kinds.find((k) => k.match.test(type.toUpperCase())) ?? { icon: Circle, className: "bg-slate-100 text-slate-500" };

const labels = { AI_ASKED: "Sent to AI", AI_ROUTED: "AI routed" };

const pretty = (type = "") => labels[type] ?? (type ? type.charAt(0) + type.slice(1).toLowerCase().replaceAll("_", " ") : "Action");

// The action DTO has no documented date field yet, so use whichever one is present.
const dateOf = (action) => action.performedAt ?? action.createdAt ?? action.actionDateTime ?? action.timestamp;

const ActivityTimeline = ({ actions = [], emptyText = "No activity yet." }) => {
    if (!actions.length) return <p className="py-2 text-slate-400">{emptyText}</p>;

    return (
        <ol className="m-0 p-0 list-none">
            {actions.map((action, i) => {
                const kind = kindOf(action.actionType);
                const date = dateOf(action);
                return (
                    <li key={action.actionId ?? i} className="relative flex gap-3 pb-4 last:pb-0">
                        {i < actions.length - 1 && <span className="absolute left-[11.5px] top-7 bottom-1 w-px bg-slate-200" />}
                        <span className={`grid place-items-center w-6 h-6 shrink-0 rounded-full ${kind.className}`}>
                            <kind.icon size={13} strokeWidth={2.4} />
                        </span>
                        <div className="min-w-0">
                            <p className="text-[13.5px] text-slate-600">
                                <b className="font-semibold text-slate-900">{action.performedByEmployee ?? "Someone"}</b> · {pretty(action.actionType)}
                                {action.documentVersion && <span className="text-slate-400"> · {action.documentVersion}</span>}
                            </p>
                            {action.note && <p className="mt-0.5 text-[13px] text-slate-500">“{action.note}”</p>}
                            {date && <time className="text-xs text-slate-400">{formatDate(date, true)}</time>}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
};

export default ActivityTimeline;
