import { useEffect, useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, CloudOff, Loader2, RefreshCw } from "lucide-react";
import Button from "./Button";

const failureReason = (error) => {
    if (error?.code === "ECONNABORTED") return "The server didn't respond within 30 seconds.";
    if (error && !error.response) return "The server can't be reached right now.";
    return "The server returned an error.";
};

// Shown in place of data when a request fails or times out.
export const LoadError = ({ error, onRetry, what = "this list", compact = false, className = "" }) => {
    const Icon = error && !error.response ? CloudOff : AlertTriangle;

    if (compact) {
        return (
            <div role="alert" className={`flex items-center gap-3 px-[18px] py-4 border-t border-slate-100 ${className}`}>
                <Icon size={18} className="shrink-0 text-rose-500" />
                <p className="flex-1 text-[13.5px] text-slate-600">
                    <b className="font-semibold text-slate-900">Failed to load {what}.</b> {failureReason(error)}
                </p>
                {onRetry && (
                    <Button size="sm" icon={RefreshCw} onClick={onRetry}>
                        Retry
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div role="alert" className={`flex flex-col items-center text-center px-5 py-12 ${className}`}>
            <span className="grid place-items-center w-11 h-11 mb-3 rounded-xl bg-rose-50 text-rose-600">
                <Icon size={20} />
            </span>
            <p className="font-semibold text-slate-900">Failed to load {what}</p>
            <p className="mt-1 max-w-sm text-[13.5px] text-slate-500">{failureReason(error)} Check that it's running, then try again.</p>
            {onRetry && (
                <Button className="mt-4" icon={RefreshCw} onClick={onRetry}>
                    Try again
                </Button>
            )}
        </div>
    );
};

// Spinner shown while data loads. After 10 s it says it's still waiting; requests give up at 30 s.
export const Loading = ({ label = "Loading…", compact = false, className = "" }) => {
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), 10000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div role="status" aria-live="polite" className={`flex items-center justify-center gap-2.5 text-slate-500 ${compact ? "py-5 border-t border-slate-100" : "py-14"} ${className}`}>
            <Loader2 size={compact ? 18 : 22} className="animate-spin text-indigo-600" />
            <span className="text-[13.5px]">{slow ? "Still waiting for the server…" : label}</span>
        </div>
    );
};

export const Spinner = ({ size = 18, className = "" }) => <Loader2 size={size} aria-label="Loading" className={`animate-spin text-indigo-600 ${className}`} />;

export const EmptyState = ({ icon: Icon, title, children, action, className = "" }) => (
    <div className={`flex flex-col items-center text-center px-5 py-12 ${className}`}>
        {Icon && (
            <span className="grid place-items-center w-11 h-11 mb-3 rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={20} />
            </span>
        )}
        <p className="font-semibold text-slate-900">{title}</p>
        {children && <p className="mt-1 max-w-sm text-[13.5px] text-slate-500">{children}</p>}
        {action && <div className="mt-4">{action}</div>}
    </div>
);

export const Skeleton = ({ className = "" }) => <span className={`block rounded-md bg-slate-100 animate-pulse ${className}`} />;

export const Pagination = ({ page, totalPages, onChange }) =>
    totalPages > 1 ? (
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-[13px] text-slate-500">
            <span>
                Page <b className="font-semibold text-slate-700">{page + 1}</b> of <b className="font-semibold text-slate-700">{totalPages}</b>
            </span>
            <div className="flex gap-1.5">
                <Button size="sm" icon={ChevronLeft} disabled={page === 0} onClick={() => onChange(page - 1)}>
                    Previous
                </Button>
                <Button size="sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
                    Next
                    <ChevronRight size={15} />
                </Button>
            </div>
        </div>
    ) : null;

// Four-segment bar: uploaded → routed → in review → decision.
export const ProgressSteps = ({ value, tone = "indigo", label }) => {
    const fill = { indigo: "bg-indigo-600", green: "bg-emerald-500", rose: "bg-rose-500", amber: "bg-amber-500" }[tone];
    return (
        <div>
            <div className="flex gap-[3px] w-[120px]" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                    <i key={step} className={`flex-1 h-[5px] rounded-sm ${step <= value ? fill : "bg-slate-200"}`} />
                ))}
            </div>
            {label && <div className="mt-1 text-xs text-slate-400 whitespace-nowrap">{label}</div>}
        </div>
    );
};
