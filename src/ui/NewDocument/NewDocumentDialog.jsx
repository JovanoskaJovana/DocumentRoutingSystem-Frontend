import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Check, FileText, Loader2 } from "lucide-react";
import Modal, { Field, inputClass } from "../components/Modal";
import Button from "../components/Button";
import DepartmentChooser from "../components/DepartmentChooser";
import FileDrop from "./FileDrop";
import Steps from "./Steps";
import documentRepository from "../../repository/documentRepository";
import { notifyDocumentsChanged } from "../../hooks/useDocumentsChanged";

const MAX_SIZE = 10 * 1024 * 1024;

const FILE = "FILE";
const TITLE = "TITLE";
const UPLOADING = "UPLOADING";
const ROUTING = "ROUTING";
const DEPARTMENT = "DEPARTMENT"; // our rules found no department, so the person chooses
const SENT = "SENT";

const STEP_NUMBER = { [FILE]: 1, [TITLE]: 2, [UPLOADING]: 3, [ROUTING]: 3, [DEPARTMENT]: 3, [SENT]: 4 };

const empty = { stage: FILE, file: null, title: "", documentId: null, sentTo: null, approvers: [], error: null };

const titleFrom = (file) => file.name.replace(/\.pdf$/i, "").replaceAll("_", " ").trim();
const sizeOf = (file) => (file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`);
const messageOf = (error, otherwise) => error?.response?.data?.message ?? otherwise;

const withFile = (file) => {
    if (!file) return empty;
    if (file.type && file.type !== "application/pdf") return { ...empty, error: "Choose a PDF file." };
    if (file.size > MAX_SIZE) return { ...empty, error: "This file is larger than 10 MB." };
    return { ...empty, stage: TITLE, file, title: titleFrom(file) };
};

const FileCard = ({ file, onChange }) => (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-line bg-canvas">
        <span className="grid place-items-center w-10 h-10 shrink-0 rounded-[10px] bg-[#E8E8FC] text-indigo-700">
            <FileText size={20} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="flex-1 min-w-0">
            <p className="truncate font-semibold">{file.name}</p>
            <p className="text-[13px] text-soft">PDF, {sizeOf(file)}</p>
        </div>
        {onChange && (
            <Button size="sm" onClick={onChange}>
                Change
            </Button>
        )}
    </div>
);

const Progress = ({ state, children }) => (
    <li className={`flex items-center gap-3 px-4 py-3.5 ${state === "next" ? "text-soft" : "font-medium"}`}>
        <span className="grid place-items-center w-6 h-6 shrink-0">
            {state === "done" ? (
                <Check size={19} strokeWidth={2.6} className="text-teal-800" aria-label="Done" />
            ) : state === "now" ? (
                <Loader2 size={19} className="animate-spin text-indigo-700" aria-label="In progress" />
            ) : (
                <i className="w-2 h-2 rounded-full bg-slate-300" />
            )}
        </span>
        {children}
    </li>
);

const Line = ({ label, children }) => (
    <div className="flex gap-4 px-4 py-3">
        <dt className="w-24 shrink-0 text-soft">{label}</dt>
        <dd className="min-w-0 font-medium break-words">{children}</dd>
    </div>
);

const box = "rounded-lg border border-line divide-y divide-line";

// `file` is there when the person has already dropped a PDF on Home. Then the dialog starts with the title.
const NewDocumentDialog = ({ open, file: dropped, onClose }) => {
    const navigate = useNavigate();
    const [state, setState] = useState(empty);
    const [choosing, setChoosing] = useState(false);
    const set = (patch) => setState((s) => ({ ...s, ...patch }));

    useEffect(() => {
        if (open) setState(withFile(dropped));
    }, [open, dropped]);

    const { stage, file, title, documentId, sentTo, approvers, error } = state;
    const busy = stage === UPLOADING || stage === ROUTING || choosing;

    const send = async (e) => {
        e.preventDefault();
        if (stage !== TITLE) return;
        if (!title.trim()) return set({ error: "Enter a title." });

        let id = documentId;
        try {
            // If only the second part failed before, the document already exists and isn't created again.
            if (!id) {
                set({ stage: UPLOADING, error: null });
                id = (await documentRepository.createDocument({ title: title.trim() }, file)).documentId;
            }
            set({ stage: ROUTING, documentId: id, error: null });
            const result = await documentRepository.routeDocument(id);
            notifyDocumentsChanged();
            if (result?.documentStatus === "FAILED_ROUTING") set({ stage: DEPARTMENT });
            else set({ stage: SENT, approvers: result?.routedToEmployees ?? [] });
        } catch (failure) {
            set({ stage: TITLE, error: messageOf(failure, id ? "The document is uploaded, but it wasn't sent. Try again." : "The upload failed. Try again.") });
        }
    };

    const close = () => {
        if (!busy) onClose();
    };

    const description = {
        [FILE]: "Step 1 of 3. Which document do you want to send?",
        [TITLE]: "Step 2 of 3. People will see this title in their lists.",
        [UPLOADING]: "Step 3 of 3. This takes a few seconds.",
        [ROUTING]: "Step 3 of 3. This takes a few seconds.",
        [DEPARTMENT]: "Step 3 of 3. Who should review it?",
        [SENT]: "Your document is on its way.",
    }[stage];

    const footer = {
        [FILE]: (
            <Button size="lg" onClick={close}>
                Cancel
            </Button>
        ),
        [TITLE]: (
            <>
                <Button size="lg" onClick={() => (documentId ? close() : setState(empty))}>
                    {documentId ? "Close" : "Back"}
                </Button>
                <Button size="lg" type="submit" variant="primary">
                    {documentId ? "Try again" : "Send"}
                </Button>
            </>
        ),
        [DEPARTMENT]: (
            <Button size="lg" disabled={busy} onClick={close}>
                Choose later
            </Button>
        ),
        [SENT]: (
            <>
                <Button size="lg" onClick={close}>
                    Close
                </Button>
                <Button
                    size="lg"
                    variant="primary"
                    onClick={() => {
                        onClose();
                        navigate(`/my-documents/${documentId}`);
                    }}
                >
                    View document
                </Button>
            </>
        ),
    }[stage];

    return (
        <Modal open={open} onClose={close} as="form" onSubmit={send} title={stage === SENT ? "Document sent" : "Upload a document"} description={description} footer={footer}>
            <Steps current={STEP_NUMBER[stage]} />

            <div className="flex flex-col gap-4 min-h-[190px] pt-1">
                {stage === FILE && (
                    <>
                        <FileDrop className="flex-1" onFile={(selected) => setState(withFile(selected))} />
                        {error && <p role="alert" className="text-rose-800">{error}</p>}
                    </>
                )}

                {stage === TITLE && (
                    <>
                        <FileCard file={file} onChange={documentId ? null : () => setState(empty)} />
                        <Field label="Title" htmlFor="nd-title" error={error} hint="It comes from the file name. You can change it.">
                            <input
                                id="nd-title"
                                className={inputClass}
                                autoComplete="off"
                                autoFocus
                                value={title}
                                aria-invalid={!!error}
                                disabled={!!documentId}
                                onChange={(e) => set({ title: e.target.value, error: null })}
                            />
                        </Field>
                    </>
                )}

                {(stage === UPLOADING || stage === ROUTING) && (
                    <ul role="status" className={box}>
                        <Progress state={stage === UPLOADING ? "now" : "done"}>Uploading “{title.trim()}”</Progress>
                        <Progress state={stage === ROUTING ? "now" : "next"}>Finding the department that should approve it</Progress>
                    </ul>
                )}

                {stage === DEPARTMENT && (
                    <DepartmentChooser
                        justUploaded
                        documentId={documentId}
                        onBusyChange={setChoosing}
                        onRouted={(department) => {
                            set({ stage: SENT, sentTo: department.name });
                            notifyDocumentsChanged();
                        }}
                    />
                )}

                {stage === SENT && (
                    <dl className={box}>
                        <Line label="Document">{title.trim()}</Line>
                        {sentTo && <Line label="Department">{sentTo}</Line>}
                        {approvers.length > 0 && <Line label="Waiting for">{approvers.join(", ")}</Line>}
                        <Line label="Next">You can follow it in My documents.</Line>
                    </dl>
                )}
            </div>
        </Modal>
    );
};

export default NewDocumentDialog;
