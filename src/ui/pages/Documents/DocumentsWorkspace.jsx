import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { Check, SearchX } from "lucide-react";
import Button from "../../components/Button";
import DocumentList from "./DocumentList";
import DocumentPane from "./DocumentPane";
import useFullscreen from "../../../hooks/useFullscreen";
import useHistoryPanel from "../../../hooks/useHistoryPanel";
import useMediaQuery from "../../../hooks/useMediaQuery";
import { notifyDocumentsChanged } from "../../../hooks/useDocumentsChanged";

const DECISION_STAYS_MS = 1100;

// The list on the left and the document on the right. The three document pages differ only in what they list.
// The open document is in the URL, so Back, a refresh and a sent link work.
const DocumentsWorkspace = ({ title, subtitle, basePath, groups, toApprove, describe, filter, searchPlaceholder, openNext = false, emptyTitle, emptyText }) => {
    const { documentId } = useParams();
    const navigate = useNavigate();
    const { search: query } = useLocation(); // the search and the filter stay when another document opens
    const sideBySide = useMediaQuery("(min-width: 768px)");
    const fullscreen = useFullscreen();
    const history = useHistoryPanel();
    const [decided, setDecided] = useState(null); // the document that this person has just decided: { id, status }

    const shownId = useRef(documentId);
    shownId.current = documentId;
    useEffect(() => () => (shownId.current = null), []);

    const lists = [...new Set(groups.map((group) => group.list))];
    const loaded = lists.every((list) => list.loaded);
    const documents = groups.flatMap(({ list, only }) => (only ? list.content.filter(only) : list.content));
    const waitingIds = new Set(toApprove.content.map((doc) => doc.documentId));

    // Open the first document, so the right side is never empty. On a phone the list comes first.
    const firstId = documents[0]?.documentId;
    useEffect(() => {
        if (!documentId && loaded && firstId != null && sideBySide) navigate(`${basePath}/${firstId}${query}`, { replace: true });
    }, [documentId, loaded, firstId, sideBySide, basePath, query, navigate]);

    const onDecided = (id, status) => {
        setDecided({ id, status });
        // The decision stays on the screen for a moment, so the person sees what happened,
        // and a second, accidental click can't land on the next document.
        setTimeout(async () => {
            const answer = openNext ? await toApprove.refresh({ silent: true }) : null;
            setDecided(null);
            notifyDocumentsChanged();
            // Go on only if we know what is next and the person hasn't opened something else meanwhile.
            if (answer && shownId.current === String(id)) {
                const next = answer.content[0];
                navigate(next ? `${basePath}/${next.documentId}` : basePath, { replace: true });
            }
        }, DECISION_STAYS_MS);
    };

    const filtering = filter?.active ?? false;
    const total = lists.reduce((sum, list) => sum + list.total, 0);
    const nothingToShow = loaded && documents.length === 0 && lists.every((list) => !list.error);

    return (
        <div className="flex h-full">
            <DocumentList
                className={documentId ? "max-md:hidden" : ""}
                title={title}
                subtitle={filtering && loaded ? `${total} ${total === 1 ? "document" : "documents"} found` : subtitle}
                basePath={basePath}
                query={query}
                filter={filter}
                searchPlaceholder={searchPlaceholder}
                groups={groups}
                selectedId={documentId}
                describe={(doc) => describe(doc.documentId === decided?.id ? { ...doc, documentStatus: decided.status } : doc, waitingIds.has(doc.documentId) && doc.documentId !== decided?.id)}
                emptyText={emptyTitle}
            />
            {documentId ? (
                <DocumentPane
                    key={documentId}
                    documentId={documentId}
                    basePath={basePath}
                    query={query}
                    waitsForMe={waitingIds.has(Number(documentId))}
                    onDecided={onDecided}
                    historyOpen={history.open}
                    onToggleHistory={history.toggle}
                    fullscreen={fullscreen}
                />
            ) : (
                nothingToShow && (
                    <section className="max-md:hidden flex flex-col flex-1 items-center justify-center gap-1 p-6 text-center bg-white">
                        <span className={`grid place-items-center w-12 h-12 mb-2 rounded-full ${filtering ? "bg-[#E8E8FC] text-indigo-700" : "bg-[#DDF1EC] text-teal-800"}`}>
                            {filtering ? <SearchX size={22} /> : <Check size={22} />}
                        </span>
                        <h2 className="text-lg font-semibold">{filtering ? "No documents found" : emptyTitle}</h2>
                        <p className="mb-3 text-soft">{filtering ? "Try another word or another status." : emptyText}</p>
                        {filtering ? (
                            <Button size="lg" onClick={filter.clear}>
                                Show all documents
                            </Button>
                        ) : (
                            <Button as={Link} size="lg" to="/">
                                Back to Home
                            </Button>
                        )}
                    </section>
                )
            )}
        </div>
    );
};

export default DocumentsWorkspace;
