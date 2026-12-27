// Pill switch for choosing between lists. `options` is [{ value, label, icon?, count? }].
const Segmented = ({ options, value, onChange, label, stretch = false, className = "" }) => (
    <div role="tablist" aria-label={label} className={`${stretch ? "grid" : "inline-grid"} grid-flow-col auto-cols-fr gap-1 p-[3px] rounded-[11px] bg-slate-200/60 ${className}`}>
        {options.map((option) => {
            const selected = option.value === value;
            return (
                <button
                    key={option.value}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onChange(option.value)}
                    className={`flex items-center justify-center gap-2 h-9 px-4 rounded-lg font-semibold whitespace-nowrap transition ${
                        selected ? "bg-white text-slate-900 shadow-card ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                    }`}
                >
                    {option.icon && <option.icon size={16} className={selected ? "text-indigo-600" : ""} />}
                    {option.label}
                    {option.count != null && (
                        <span className={`px-1.5 rounded-full text-xs ${selected ? "bg-indigo-50 text-indigo-700" : "bg-slate-200 text-slate-500"}`}>{option.count}</span>
                    )}
                </button>
            );
        })}
    </div>
);

export default Segmented;
