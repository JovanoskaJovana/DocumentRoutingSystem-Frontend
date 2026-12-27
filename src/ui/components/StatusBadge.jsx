import { statusLabel } from "../../utils/documents";

const tones = {
    orange: "bg-peach text-peach-ink",
    violet: "bg-[#E8E8FC] text-indigo-700",
    green: "bg-[#DDF1EC] text-teal-800",
    red: "bg-[#FBE6EA] text-rose-800",
    gray: "bg-slate-100 text-soft",
};

export const Tag = ({ tone, children }) => (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
);

const StatusBadge = ({ document, waitsForMe }) => {
    const { label, tone } = statusLabel(document, waitsForMe);
    return <Tag tone={tone}>{label}</Tag>;
};

export default StatusBadge;
