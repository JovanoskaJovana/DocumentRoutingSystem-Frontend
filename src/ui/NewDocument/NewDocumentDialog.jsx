import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Check, CheckCircle2, FileText, Loader2, Route, Upload } from "lucide-react";
import Modal, { Field, inputClass } from "../components/Modal";
import Button from "../components/Button";
import { Badge } from "../components/StatusBadge";
import documentRepository from "../../repository/documentRepository";
import { notifyDocumentsChanged } from "../../hooks/useDocumentsChanged";
import DepartmentChooser from "../components/DepartmentChooser";

const MAX_SIZE = 10 * 1024 * 1024;
const STEPS = ["Details", "File", "Routing"];

const initialState = {
    step: 1,
    title: "",
    file: null,
    documentId: null,
    uploading: false,
    routing: false,
    needsDepartment: false, // true when automatic routing found no match
    done: null, // { manualDepartment? }
    error: null,
};

const Stepper = ({ step }) => (
    <div className="grid grid-cols-3 gap-2" aria-hidden="true">
        {STEPS.map((label, i) => {
            const n = i + 1;
            return (
                <div key={label}>
                    <i className={`block h-1 rounded-full transition-colors duration-300 ${n <= step ? "bg-indigo-600" : "bg-slate-200"}`} />
                    <span className={`block mt-1.5 text-xs font-semibold ${n === step ? "text-indigo-700" : n < step ? "text-slate-600" : "text-slate-400"}`}>
                        {n} · {label}
                    </span>
                </div>
            );
        })}
    </div>
);

const NewDocumentDialog = ({ open, onClose }) => {
    const navigate = useNavigate();
    const [state, setState] = useState(initialState);
    const [dragging, setDragging] = useState(false);
    const fileInput = useRef(null);
    const set = (patch) => setState((s) => ({ ...s, ...patch }));

    useEffect(() => {
        if (open) setState(initialState);
    }, [open]);

    const { step, title, file, documentId, uploading, routing, needsDepartment, done, error } = state;
    const busy = uploading || routing;

    const upload = async (selected) => {
        if (!selected || documentId || uploading) return;
        if (selected.type && selected.type !== "application/pdf") return set({ error: "Choose a PDF file." });
        if (selected.size > MAX_SIZE) return set({ error: "That file is larger than 10 MB." });

        set({ file: selected, uploading: true, error: null });
        try {
            const data = await documentRepository.createDocument({ title: title.trim() }, selected);
            set({ documentId: data.documentId, uploading: false });
        } catch {
            set({ file: null, uploading: false, error: "Upload failed. Try again." });
        }
    };

    const route = async () => {
        set({ routing: true, error: null });
        try {
            const result = await documentRepository.routeDocument(documentId);
            if (result?.documentStatus === "FAILED_ROUTING") {
                set({ routing: false, needsDepartment: true });
                notifyDocumentsChanged(); // it is in the lists now, as "Needs routing"
            } else {
                set({ routing: false, done: {} });
                notifyDocumentsChanged();
            }
        } catch {
            set({ routing: false, error: "Routing failed. Try again." });
        }
    };

    const next = (e) => {
        e?.preventDefault();
        if (step === 1) {
            if (!title.trim()) return set({ error: "Enter a title to continue." });
            return set({ step: 2, error: null });
        }
        if (step === 2) {
            if (!documentId) return set({ error: "Add a PDF to continue." });
            return set({ step: 3, error: null });
        }
        if (!needsDepartment) route();
    };

    const close = () => {
        if (!busy) onClose();
    };

    if (done) {
        return (
            <Modal open={open} onClose={close} title="Document sent" width="max-w-[440px]">
                <div className="flex flex-col items-center text-center py-2">
                    <span className="grid place-items-center w-14 h-14 mb-3 rounded-full bg-emerald-100 text-emerald-600">
                        <CheckCircle2 size={26} />
                    </span>
                    <p className="text-base font-semibold">“{title.trim()}” is on its way</p>
                    <p className="mt-1 text-slate-500">
                        {done.manualDepartment ? `Sent to ${done.manualDepartment}. ` : "Flowdesk routed it automatically. "}
                        It's now waiting for approval.
                    </p>
                    <div className="flex gap-2 mt-5">
                        <Button onClick={onClose}>Close</Button>
                        <Button
                            variant="primary"
                            onClick={() => {
                                onClose();
                                navigate(`/documents/${documentId}`);
                            }}
                        >
                            Open document
                        </Button>
                    </div>
                </div>
            </Modal>
        );
    }

    return (
        <Modal
            open={open}
            onClose={close}
            as="form"
            onSubmit={next}
            title="New document"
            description="Upload a PDF and Flowdesk routes it for approval."
            footer={
                <>
                    <Button variant="ghost" disabled={busy}onClick={() => (step === 1 ? close() : set({ step: step - 1, error: null }))}>
                        {step === 1 ? "Cancel" : "Back"}
                    </Button>
                    {!(step === 3 && needsDepartment) && (
                        <Button type="submit" variant="primary" loading={routing} disabled={uploading} icon={step === 3 ? Route : undefined}>
                            {step === 3 ? (routing ? "Routing…" : "Route document") : "Continue"}
                        </Button>
                    )}
                </>
            }
        >
            <Stepper step={step} />

            {step === 1 && (
                <Field label="Title" htmlFor="nd-title" error={error}>
                    <input
                        id="nd-title"
                        className={inputClass}
                        placeholder="Q4 budget draft"
                        autoComplete="off"
                        value={title}
                        aria-invalid={!!error}
                        disabled={!!documentId}
                        onChange={(e) => set({ title: e.target.value, error: null })}
                    />
                </Field>
            )}

            {step === 2 &&
                (file ? (
                    <div className="flex items-center gap-3 p-3 rounded-[10px] border border-slate-200 bg-slate-50/70">
                        <span className="grid place-items-center w-[30px] h-[30px] rounded-lg bg-indigo-50 text-indigo-600">
                            <FileText size={16} />
                        </span>
                        <div className="flex-1 min-w-0">
                            <div className="truncate font-semibold">{file.name}</div>
                            <div className="text-[12.5px] text-slate-400">
                                {uploading ? "Uploading…" : `${Math.max(1, Math.round(file.size / 1024))} KB · Document #${documentId}`}
                            </div>
                        </div>
                        {uploading ? <Loader2 size={18} className="animate-spin text-indigo-600" /> : <Badge tone="green" icon={Check}>Uploaded</Badge>}
                    </div>
                ) : (
                    <>
                        <label
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragging(true);
                            }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setDragging(false);
                                upload(e.dataTransfer.files?.[0]);
                            }}
                            className={`flex flex-col items-center gap-2 px-4 py-8 rounded-xl border-[1.5px] border-dashed text-center cursor-pointer transition-colors ${
                                dragging ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-indigo-500 hover:bg-indigo-50"
                            }`}
                        >
                            <input ref={fileInput} type="file" accept="application/pdf" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
                            <span className="grid place-items-center w-10 h-10 rounded-[10px] bg-indigo-50 text-indigo-600">
                                <Upload size={20} />
                            </span>
                            <b className="font-semibold">Drop a PDF here or browse</b>
                            <small className="text-[12.5px] text-slate-400">PDF up to 10 MB</small>
                        </label>
                        {error && <p className="text-[12.5px] text-rose-700">{error}</p>}
                    </>
                ))}

            {step === 3 && !needsDepartment && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl border border-indigo-200 bg-gradient-to-b from-indigo-50/60 to-indigo-50">
                    <span className="grid place-items-center w-9 h-9 rounded-[9px] bg-white text-indigo-600 shadow-card">
                        <Route size={18} />
                    </span>
                    <div>
                        <p className="font-semibold">Automatic routing</p>
                        <p className="text-[13px] text-slate-500">
                            Flowdesk reads the document and sends it to the department that should approve it. If it can't find a match, you'll choose one.
                        </p>
                        {error && <p className="mt-2 text-[12.5px] text-rose-700">{error}</p>}
                    </div>
                </div>
            )}

            {step === 3 && needsDepartment && (
                <DepartmentChooser
                    documentId={documentId}
                    onBusyChange={(value) => set({ routing: value })}
                    onRouted={(department) => {
                        set({ done: { manualDepartment: department.name } });
                        notifyDocumentsChanged();
                    }}
                />
            )}
        </Modal>
    );
};

export default NewDocumentDialog;
