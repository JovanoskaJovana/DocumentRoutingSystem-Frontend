import { Loader2 } from "lucide-react";

const variants = {
    primary: "bg-indigo-600 text-white shadow-primary hover:bg-indigo-700",
    secondary: "bg-white text-slate-900 border border-slate-300 shadow-card hover:bg-slate-50 hover:border-slate-400",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    approve: "bg-emerald-600 text-white shadow-card hover:bg-emerald-700",
    reject: "bg-white text-rose-700 border border-rose-200 hover:bg-rose-50",
    danger: "bg-rose-600 text-white shadow-card hover:bg-rose-700",
};

const sizes = {
    sm: "h-8 px-2.5 text-[13px] gap-1.5",
    md: "h-9 px-3.5 text-[13.5px] gap-2",
    lg: "h-11 px-[18px] text-sm gap-2",
};

const Button = ({
    as: Component = "button",
    variant = "secondary",
    size = "md",
    icon: Icon,
    loading = false,
    className = "",
    children,
    ...props
}) => {
    const iconSize = size === "sm" ? 15 : 16;
    return (
        <Component
            className={`inline-flex items-center justify-center rounded-lg font-semibold whitespace-nowrap transition-colors duration-150 active:scale-[.98] disabled:opacity-60 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
            {...(Component === "button" && { type: "button" })}
            {...props}
        >
            {loading ? <Loader2 size={iconSize} className="animate-spin" /> : Icon && <Icon size={iconSize} strokeWidth={2} />}
            {children}
        </Component>
    );
};

export const IconButton = ({ icon: Icon, label, className = "", size = 18, ...props }) => (
    <button
        type="button"
        aria-label={label}
        title={label}
        className={`relative grid place-items-center w-[34px] h-[34px] rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 aria-expanded:bg-slate-100 aria-expanded:text-slate-900 disabled:opacity-50 ${className}`}
        {...props}
    >
        <Icon size={size} strokeWidth={1.8} />
    </button>
);

export default Button;
