import { Search, X } from "lucide-react";

const ListFilter = ({ filter, placeholder }) => (
    <div className="shrink-0 border-b border-line">
        {/* As high as the facts next to it, so the lines meet. */}
        <div className="flex items-center h-[68px] px-3.5 border-b border-line">
            <div className="relative w-full">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft pointer-events-none" aria-hidden="true" />
                <input
                    type="text"
                    role="searchbox"
                    aria-label="Search documents"
                    placeholder={placeholder}
                    autoComplete="off"
                    maxLength={100}
                    value={filter.text}
                    onChange={(e) => filter.type(e.target.value)}
                    onKeyDown={(e) => e.key === "Escape" && filter.text && filter.clearSearch()}
                    className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-300 bg-white placeholder:text-soft transition focus:outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-500/20"
                />
                {filter.text && (
                    <button type="button" aria-label="Clear the search" title="Clear the search" onClick={filter.clearSearch} className="absolute right-1.5 top-1/2 -translate-y-1/2 grid place-items-center w-7 h-7 rounded-md text-soft hover:bg-tint hover:text-indigo-700">
                        <X size={16} />
                    </button>
                )}
            </div>
        </div>
        <div role="group" aria-label="Status" className={`flex px-2 ${filter.options.length > 3 ? "justify-between" : "gap-3"}`}>
            {filter.options.map(({ value, label }) => {
                const selected = filter.show === value;
                return (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => filter.choose(value)}
                        className={`h-10 px-1.5 xl:px-2 -mb-px border-b-2 text-[13px] font-semibold whitespace-nowrap transition-colors focus-visible:ring-inset ${
                            selected ? "border-indigo-700 text-indigo-700" : "border-transparent text-soft hover:text-ink"
                        }`}
                    >
                        {label}
                    </button>
                );
            })}
        </div>
    </div>
);

export default ListFilter;
