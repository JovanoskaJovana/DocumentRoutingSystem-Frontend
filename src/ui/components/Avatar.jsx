import { initials } from "../../utils/documents";

const gradients = [
    "from-indigo-500 to-violet-500",
    "from-sky-500 to-indigo-500",
    "from-emerald-500 to-sky-500",
    "from-amber-500 to-rose-500",
    "from-fuchsia-500 to-indigo-500",
];

const sizes = { xs: "w-5 h-5 text-[9px]", sm: "w-6 h-6 text-[10px]", md: "w-8 h-8 text-xs" };

// Same name always gets the same color.
const pick = (name = "") => gradients[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % gradients.length];

const Avatar = ({ name, size = "sm" }) => (
    <span
        aria-hidden="true"
        title={name}
        className={`inline-grid place-items-center shrink-0 rounded-full bg-gradient-to-br font-semibold text-white ${pick(name)} ${sizes[size]}`}
    >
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
