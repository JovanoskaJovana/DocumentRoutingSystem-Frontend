import { useCallback, useEffect, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import Button from "./Button";
import { LoadError, Loading } from "./Feedback";
import documentRepository from "../../repository/documentRepository";
import useAiSuggestion from "../../hooks/documentHooks/useAiSuggestion";

const Box = ({ children, ...props }) => (
    <div className="p-[18px] rounded-lg bg-tint border border-indigo-100" {...props}>
        {children}
    </div>
);

// The departments for a document that our rules could not route, with the AI's suggestion if there is one.
// `justUploaded`: the AI may still be reading the document, so wait for it a few seconds.
const DepartmentChooser = ({ documentId, onRouted, onBusyChange, justUploaded = false }) => {
    const [departments, setDepartments] = useState(null);
    const [loadError, setLoadError] = useState(null);
    const [routing, setRouting] = useState(false);
    const [error, setError] = useState(null);
    const [picked, setPicked] = useState(""); // key of the department in the list
    const [listOpen, setListOpen] = useState(false);
    const suggestion = useAiSuggestion(documentId, justUploaded);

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
    if (suggestion.status === "CHECKING") return <Box><Loading compact /></Box>;
    if (suggestion.status === "WAITING") {
        return (
            <Box role="status">
                <p className="flex items-center gap-2.5 font-semibold">
                    <Loader2 size={18} className="shrink-0 animate-spin text-indigo-700" aria-hidden="true" />
                    AI is reading the document…
                </p>
                <p className="mt-0.5 text-soft">This takes a few seconds. Then you can confirm or choose the department.</p>
            </Box>
        );
    }
    if (loadError) return <Box><LoadError compact className="!p-0" error={loadError} what="the departments" onRetry={load} /></Box>;
    if (!departments) return <Box><Loading compact /></Box>;
    if (departments.length === 0) return <Box><p>No departments are available. Ask your admin to add one.</p></Box>;

    const suggested = departments.find((department) => department.key === suggestion.departmentKey);
    const choosing = listOpen || !suggested;
    const chosen = departments.find((department) => department.key === picked);

    return (
        <Box>
            <h3 className="text-base font-semibold">{suggested ? `Send it to ${suggested.name}?` : "Choose the department"}</h3>
            <p className="mt-0.5 text-soft break-words">{suggestion.message ?? "No department was found automatically. Who should review this document?"}</p>
            <div className="flex flex-wrap gap-2.5 mt-3.5">
                {choosing ? (
                    <>
                        {/* The browser's own arrow can't be moved away from the edge, so we draw one. */}
                        <div className="relative flex-1 min-w-[180px]">
                            <select
                                aria-label="Department"
                                value={picked}
                                disabled={routing}
                                onChange={(e) => setPicked(e.target.value)}
                                className="w-full h-10 pl-3.5 pr-11 rounded-lg border border-slate-300 bg-white appearance-none"
                            >
                                <option value="">Choose a department</option>
                                {departments.map((department) => (
                                    <option key={department.key} value={department.key}>
                                        {department.name}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-soft pointer-events-none" aria-hidden="true" />
                        </div>
                        <Button size="lg" variant="primary" disabled={!chosen} loading={routing} onClick={() => choose(chosen)}>
                            Send
                        </Button>
                    </>
                ) : (
                    <>
                        <Button size="lg" variant="primary" loading={routing} onClick={() => choose(suggested)}>
                            Send to {suggested.name}
                        </Button>
                        <Button size="lg" disabled={routing} onClick={() => setListOpen(true)}>
                            Another department
                        </Button>
                    </>
                )}
            </div>
            {error && <p role="alert" className="mt-2.5 text-rose-800">{error}</p>}
        </Box>
    );
};

export default DepartmentChooser;
