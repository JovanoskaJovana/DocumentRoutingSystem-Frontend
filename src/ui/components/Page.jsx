// Standard scrolling page body with a large title row.
const Page = ({ title, description, actions, children, width = "max-w-[1280px]" }) => (
    <div className={`${width} mx-auto px-8 pt-7 pb-12`}>
        {(title || actions) && (
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                    {title && <h1 className="text-2xl font-bold tracking-tight">{title}</h1>}
                    {description && <p className="mt-1 text-slate-600">{description}</p>}
                </div>
                {actions && <div className="flex gap-2">{actions}</div>}
            </div>
        )}
        {children}
    </div>
);

export default Page;
