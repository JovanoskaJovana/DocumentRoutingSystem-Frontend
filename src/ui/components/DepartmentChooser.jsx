import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Building2, Loader2, Route } from "lucide-react";
import { LoadError, Loading } from "./Feedback";
import documentRepository from "../../repository/documentRepository";
import useAiSuggestion from "../../hooks/documentHooks/useAiSuggestion";

const CHOOSE = "Choose the department that should approve this document.";

const noticeFor = (suggestion, suggestedDepartment) => {
    if (suggestion.status === "CHECKING") return { title: "One moment…", text: "Looking for the right department." };
    if (suggestion.status === "WAITING") {
        return { title: "AI is reading the document…", text: "This takes a few seconds. Then you can confirm or choose the department.", waiting: true };
    }
    if (suggestedDepartment) {
        return {
            title: `Suggested department: ${suggestedDepartment.name}`,
            text: suggestion.message,
            hint: "Click it to confirm, or choose another one.",
        };
    }
    if (suggestion.status === "READY" && !suggestion.departmentKey) {
        return { title: "Please choose the department", text: suggestion.message, warning: true };
    }
    return { title: "Automatic routing didn't find a match", text: CHOOSE, warning: true };
};

// One box that changes. It is orange only when the person has to decide without help.
const ManualRoutingNotice = ({ suggestion, suggestedDepartment }) => {
    const { title, text, hint, waiting, warning } = noticeFor(suggestion, suggestedDepartment);
    const Icon = warning ? AlertTriangle : waiting ? Loader2 : Route;
    return (
        <div
            aria-live="polite"
            className={`flex gap-3 p-3.5 rounded-xl transition-colors ${warning ? "bg-orange-50 text-orange-800" : "bg-indigo-50 text-indigo-800"}`}
        >
            <Icon size={20} className={`shrink-0 ${waiting ? "animate-spin" : ""}`} aria-hidden="true" />
            <div className="min-w-0 break-words">
                <p className="font-semibold">{title}</p>
                <p className="text-[13px] text-slate-600">{text}</p>
                {hint && <p className="text-[13px] text-slate-600">{hint}</p>}
            </div>
        </div>
    );
};

// The departments for a document that our rules could not route, with the AI's suggestion if there is one.
const DepartmentChooser = ({ documentId, onRouted, onBusyChange }) => {
    const [departments, setDepartments] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [routing, setRouting] = useState(false);
    const [error, setError] = useState(null);
    const suggestion = useAiSuggestion(documentId, true);

    const load = useCallback(async () => {
        setLoadError(null);
        try {
            setDepartments((await documentRepository.getmanualRouteDocumentDepartments(documentId)) ?? []);
        } catch (e) {
            setLoadError(e);
        }
    }, [documentId]);

    useEffect(() => {
        load();
    }, [load]);

    const choose = async (department) => {
        setRouting(true);
        setError(null);
        onBusyChange?.(true);
        try {
            await documentRepository.manualRouteDocument(documentId, department.key, suggestion.status === "READY");
            onBusyChange?.(false);
            onRouted(department);
        } catch {
            setRouting(false);
            onBusyChange?.(false);
            setError("Routing failed. Try again.");
        }
    };

    // The departments appear after the AI has answered. The hook gives up after 10 seconds, so nobody is locked out.
    if (suggestion.status === "CHECKING" || suggestion.status === "WAITING") return <ManualRoutingNotice suggestion={suggestion} />;
    if (loadError) return <LoadError compact error={loadError} what="the departments" onRetry={load} />;
    if (!departments) return <Loading />;
    if (departments.length === 0) return <p className="text-slate-500">No departments are available. Ask your admin to add one.</p>;

    const suggestedDepartment = suggestion.departmentKey
        ? departments.find((department) => department.key === suggestion.departmentKey)
        : undefined;

    return (
        <>
            <ManualRoutingNotice suggestion={suggestion} suggestedDepartment={suggestedDepartment} />
            <div className="grid grid-cols-2 gap-2">
                {departments.map((department) => (
                    <button
                        key={department.id ?? department.key}
                        type="button"
                        disabled={routing}
                        onClick={() => choose(department)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-[10px] border text-left font-medium transition-colors hover:border-indigo-500 hover:bg-indigo-50 disabled:opacity-60 ${
                            department === suggestedDepartment ? "border-indigo-500 bg-indigo-50" : "border-slate-200"
                        }`}
                    >
                        <span className="grid place-items-center w-8 h-8 rounded-lg bg-slate-100 text-slate-500">
                            <Building2 size={16} />
                        </span>
                        {department.name}
                        {department === suggestedDepartment && (
                            <span className="ml-auto text-xs font-semibold text-indigo-700">Suggested by AI</span>
                        )}
                    </button>
                ))}
            </div>
            {error && <p className="text-[12.5px] text-rose-700">{error}</p>}
        </>
    );
};

export default DepartmentChooser;
