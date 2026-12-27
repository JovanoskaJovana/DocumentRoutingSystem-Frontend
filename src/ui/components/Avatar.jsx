import { initials } from "../../utils/documents";

const colors = [
    "bg-violet-100 text-violet-800",
    "bg-teal-100 text-teal-800",
    "bg-pink-100 text-pink-800",
    "bg-amber-100 text-amber-800",
    "bg-sky-100 text-sky-800",
];

const sizes = { xs: "w-5 h-5 text-[9px]", sm: "w-[30px] h-[30px] text-xs", md: "w-8 h-8 text-xs", lg: "w-[38px] h-[38px] text-xs" };

// Same name always gets the same color.
const pick = (name = "") => colors[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % colors.length];

const Avatar = ({ name, size = "sm", className }) => (
    <span aria-hidden="true" title={name} className={`inline-grid place-items-center shrink-0 rounded-full font-bold ${className ?? pick(name)} ${sizes[size]}`}>
        {initials(name)}
    </span>
);

export const Person = ({ name, size = "xs", className = "" }) =>
    name ? (
        <span className={`inline-flex items-center gap-1.5 min-w-0 ${className}`}>
            <Avatar name={name} size={size} />
            <span className="truncate">{name}</span>
        </span>
    ) : (
        <span className="text-slate-400">—</span>
    );

export default Avatar;
