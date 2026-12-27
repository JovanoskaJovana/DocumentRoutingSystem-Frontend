const Card = ({ as: Component = "section", className = "", children, ...props }) => (
    <Component className={`bg-white border border-slate-200 rounded-xl shadow-card ${className}`} {...props}>
        {children}
    </Component>
);

export const CardHeader = ({ title, children }) => (
    <div className="flex items-center justify-between gap-3 px-[18px] pt-4 pb-3">
        <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
        {children}
    </div>
);

export default Card;
