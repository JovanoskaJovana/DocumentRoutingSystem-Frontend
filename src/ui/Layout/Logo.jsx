const Logo = ({ scale = 1, withText = true }) => (
    <span className="inline-flex items-center gap-2.5 font-bold text-[13px] tracking-[.16em] text-slate-900">
        <svg width={20 * scale} height={26 * scale} viewBox="0 0 22 28" aria-hidden="true">
            <path d="M7 4H2.5v20H7" fill="none" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M9 2l10.5 3.5v20L9 22z" fill="#4F46E5" fillOpacity=".14" stroke="#4F46E5" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
        {withText && "FLOWDESK"}
    </span>
);

export default Logo;
