import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FileText } from "lucide-react";
import Modal, { Field, inputClass } from "../../components/Modal";
import Button from "../../components/Button";
import useCreateVersion from "../../../hooks/documentVersionHooks/useCreateVersion";
import { notifyDocumentsChanged } from "../../../hooks/useDocumentsChanged";

const EditDocumentDialog = ({ open, onClose, documentId, currentTitle, currentVersion, onSaved }) => {
    const [title, setTitle] = useState("");
    const [changeNote, setChangeNote] = useState("");
    const [file, setFile] = useState(null);
    const [errors, setErrors] = useState({});
    const { updateDocument, loading } = useCreateVersion();

    useEffect(() => {
        if (!open) return;
        setTitle(currentTitle ?? "");
        setChangeNote("");
        setFile(null);
        setErrors({});
    }, [open, currentTitle]);

    const submit = async (e) => {
        e.preventDefault();
        const nextErrors = {
            title: !title.trim() && "Enter a title.",
            changeNote: !changeNote.trim() && "Describe what changed so approvers know what to look at.",
        };
        if (nextErrors.title || nextErrors.changeNote) return setErrors(nextErrors);

        const ok = await updateDocument(documentId, { file, title: title.trim(), changeNote: changeNote.trim() });
        if (ok) {
            toast.success(file ? "New version uploaded" : "Changes saved");
            notifyDocumentsChanged();
            onSaved?.();
            onClose();
        }
    };

    return (
        <Modal
            open={open}
            onClose={() => !loading && onClose()}
            as="form"
            onSubmit={submit}
            title="Edit document"
            description="Saving creates a new version. Earlier versions stay in the history."
            footer={
                <>
                    <Button variant="ghost" disabled={loading} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" variant="primary" loading={loading}>
                        Save changes
                    </Button>
                </>
            }
        >
            <Field label="Title" htmlFor="ed-title" error={errors.title}>
                <input
                    id="ed-title"
                    className={inputClass}
                    value={title}
                    aria-invalid={!!errors.title}
                    onChange={(e) => {
                        setTitle(e.target.value);
                        setErrors((x) => ({ ...x, title: null }));
                    }}
                />
            </Field>
            <Field label="Change note" htmlFor="ed-note" error={errors.changeNote}>
                <input
                    id="ed-note"
                    className={inputClass}
                    placeholder="Updated totals in section 2"
                    value={changeNote}
                    aria-invalid={!!errors.changeNote}
                    onChange={(e) => {
                        setChangeNote(e.target.value);
                        setErrors((x) => ({ ...x, changeNote: null }));
                    }}
                />
            </Field>
            <Field label="File" optional hint="Leave it to keep the current file.">
                <div className="flex items-center gap-3 p-3 rounded-[10px] border border-slate-200 bg-slate-50/70">
                    <span className="grid place-items-center w-[30px] h-[30px] rounded-lg bg-indigo-50 text-indigo-600">
                        <FileText size={16} />
                    </span>
                    <div className="flex-1 min-w-0">
                        <div className="truncate font-semibold">{file ? file.name : `${currentTitle ?? "Document"}.pdf`}</div>
                        <div className="text-[12.5px] text-slate-400">{file ? "New file · becomes the next version" : `Current file · ${currentVersion ?? ""}`}</div>
                    </div>
                    <label className="inline-flex items-center h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-[13px] font-semibold shadow-card cursor-pointer hover:bg-slate-50">
                        Replace
                        <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                    </label>
                </div>
            </Field>
        </Modal>
    );
};

export default EditDocumentDialog;
