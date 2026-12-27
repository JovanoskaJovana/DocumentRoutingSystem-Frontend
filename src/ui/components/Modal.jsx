import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { IconButton } from "./Button";

const Modal = ({ open, onClose, title, description, children, footer, width = "max-w-[560px]", as = "div", onSubmit }) => {
    const panelRef = useRef(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && closeRef.current();
        document.addEventListener("keydown", onKey);
        const field = panelRef.current?.querySelector("input:not([type=file]):not([type=radio]):not(:disabled), textarea");
        field?.focus();
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);

    if (!open) return null;

    const Panel = as;

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center p-6 bg-slate-900/40 backdrop-blur-[2px] animate-fade-in"
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <Panel
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onSubmit={onSubmit}
                noValidate={as === "form" || undefined}
                className={`flex flex-col w-full ${width} max-h-[calc(100vh-48px)] bg-white rounded-2xl shadow-pop animate-pop-in`}
            >
                <div className="flex items-start justify-between gap-4 px-[22px] pt-5">
                    <div>
                        <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
                        {description && <p className="mt-0.5 text-[13px] text-slate-400">{description}</p>}
                    </div>
                    <IconButton icon={X} label="Close" onClick={onClose} />
                </div>
                <div className="flex flex-col gap-4 px-[22px] py-[18px] overflow-auto">{children}</div>
                {footer && (
                    <div className="flex items-center justify-between gap-2 px-[22px] py-3.5 border-t border-slate-100 bg-slate-50/70 rounded-b-2xl">
                        {footer}
                    </div>
                )}
            </Panel>
        </div>
    );
};

export const Field = ({ label, hint, optional, error, htmlFor, children }) => (
    <div className="flex flex-col gap-1.5">
        {label && (
            <label htmlFor={htmlFor} className="text-[13px] font-semibold">
                {label}
                {optional && <span className="font-normal text-slate-400"> · optional</span>}
            </label>
        )}
        {children}
        {error ? <p className="text-[12.5px] text-rose-700">{error}</p> : hint && <p className="text-[12.5px] text-slate-400">{hint}</p>}
    </div>
);

export const inputClass =
    "w-full h-[38px] px-3 rounded-lg border border-slate-200 bg-white shadow-card text-slate-900 placeholder:text-slate-400 transition hover:border-slate-300 focus:outline-none focus:border-indigo-500 focus:ring-[3px] focus:ring-indigo-500/20 aria-[invalid=true]:border-rose-500";

export default Modal;
