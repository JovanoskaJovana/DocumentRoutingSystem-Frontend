import { useEffect, useRef } from "react";
import { Link } from "react-router";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import { LoadError, Loading } from "../../components/Feedback";
import ListFilter from "./ListFilter";

const Item = ({ doc, to, selected, describe }) => {
    const { person, left, right } = describe(doc);
    const ref = useRef(null);

    // After a decision the next document opens by itself. It has to be visible in a long list too.
    useEffect(() => {
        if (selected) ref.current?.scrollIntoView({ block: "nearest" });
    }, [selected]);

    return (
        <li>
            <Link
                ref={ref}
                to={to}
                aria-current={selected ? "true" : undefined}
                className={`flex items-center gap-3 h-[68px] px-[18px] border-b border-line focus-visible:ring-inset ${selected ? "bg-tint shadow-[inset_3px_0_0_#4338CA]" : "transition-colors hover:bg-slate-100"}`}
            >
                <Avatar name={person} size="md" className={selected ? "bg-white text-indigo-800" : undefined} />
                <span className="flex-1 min-w-0">
                    <span className="block truncate font-semibold">{doc.title}</span>
                    <span className="flex items-center justify-between gap-2 min-h-[23px] text-[13px] text-soft">
                        <span className="truncate">{left}</span>
                        <span className="shrink-0">{right}</span>
                    </span>
                </span>
            </Link>
        </li>
    );
};

const DocumentList = ({ title, subtitle, basePath, query, filter, searchPlaceholder, groups, selectedId, describe, emptyText, className }) => {
    const lists = [...new Set(groups.map((group) => group.list))];
    const failed = lists.find((list) => list.error);
    const loaded = lists.every((list) => list.loaded);
    const shown = groups.map((group) => ({ ...group, documents: group.only ? group.list.content.filter(group.only) : group.list.content })).filter((group) => group.documents.length > 0);

    return (
        <section aria-label={title} className={`flex flex-col w-full md:w-[300px] xl:w-[320px] shrink-0 bg-[#FAFBFC] border-r border-line ${className}`}>
            {/* The same height as the header of the document, so the two lines meet. */}
            <header className="flex flex-col justify-center shrink-0 h-[72px] px-[18px] border-b border-line">
                <h1 className="truncate text-lg font-bold leading-snug">{title}</h1>
                <p className="truncate text-[13px] text-soft" aria-live="polite">{subtitle}</p>
            </header>
            {filter && <ListFilter filter={filter} placeholder={searchPlaceholder} />}
            <div className="flex-1 min-h-0 overflow-y-auto">
                {failed && <LoadError compact className="py-10" error={failed.error} what="this list" onRetry={failed.refresh} />}
                {!loaded && !failed && <Loading />}
                {loaded && shown.length === 0 && !failed && (
                    <div className={`px-[18px] py-10 text-center text-soft ${filter?.active ? "" : "md:hidden"}`}>
                        <p>{filter?.active ? "No documents found" : emptyText}</p>
                        {filter?.active && (
                            <Button className="mt-3" onClick={filter.clear}>
                                Show all documents
                            </Button>
                        )}
                    </div>
                )}
                {loaded &&
                    shown.map(({ label, list, documents }, i) => (
                        <div key={label ?? "all"}>
                            {label && <h2 className="px-[18px] pt-3.5 pb-1.5 border-b border-line text-[13px] font-semibold text-soft">{label}</h2>}
                            <ul>
                                {documents.map((doc) => (
                                    <Item key={doc.documentId} doc={doc} to={`${basePath}/${doc.documentId}${query}`} selected={String(doc.documentId) === selectedId} describe={describe} />
                                ))}
                            </ul>
                            {/* Two groups can come from one list. The button stands after the last of them. */}
                            {list.showMore && shown[i + 1]?.list !== list && (
                                <div className="p-3 border-b border-line text-center">
                                    <Button loading={list.loading} onClick={list.showMore}>
                                        Show more
                                    </Button>
                                </div>
                            )}
                        </div>
                    ))}
            </div>
        </section>
    );
};

export default DocumentList;
