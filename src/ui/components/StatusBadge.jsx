import { AlertTriangle, Check, Clock, Eye, X } from "lucide-react";
import { getStatusMeta } from "../../utils/documents";

const tones = {
    amber: "bg-amber-100 text-amber-700",
    violet: "bg-violet-100 text-violet-800",
    green: "bg-emerald-100 text-emerald-700",
    rose: "bg-rose-100 text-rose-700",
    orange: "bg-orange-100 text-orange-700",
    slate: "bg-slate-100 text-slate-600",
    indigo: "bg-indigo-50 text-indigo-700",
};

const icons = { amber: Clock, violet: Eye, green: Check, rose: X, orange: AlertTriangle };

export const Badge = ({ tone = "slate", icon: Icon, children, className = "" }) => (
    <span className={`inline-flex items-center gap-1 h-[22px] px-2 rounded-md text-xs font-semibold whitespace-nowrap ${tones[tone]} ${className}`}>
        {Icon && <Icon size={13} strokeWidth={2.4} />}
        {children}
    </span>
);

const StatusBadge = ({ status, label }) => {
    const meta = getStatusMeta(status);
    return (
        <Badge tone={meta.tone} icon={icons[meta.tone]}>
            {label ?? meta.label}
        </Badge>
    );
};

export default StatusBadge;
