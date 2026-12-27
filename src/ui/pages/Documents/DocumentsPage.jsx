import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Building2, ChevronDown, Download, FileText, FolderOpen, Plus, Search, Upload } from "lucide-react";
import Page from "../../components/Page";
import Card from "../../components/Card";
import Segmented from "../../components/Segmented";
import Button, { IconButton } from "../../components/Button";
import StatusBadge from "../../components/StatusBadge";
import DocumentMenu, { DownloadIconButton } from "../../components/DocumentMenu";
import { Person } from "../../components/Avatar";
import { EmptyState, LoadError, Loading, Pagination, ProgressSteps } from "../../components/Feedback";
import useDocumentUploads from "../../../hooks/documentHooks/useDocumentUploads";
import useRoutedToDepartment from "../../../hooks/documentHooks/useRoutedToDepartment";
import useDownloadEmployee from "../../../hooks/documentDownloadHooks/useDownloadsEmployee";
import useDownloadDocument from "../../../hooks/documentDownloadHooks/useDownloadDocument";
import useDocumentsChanged from "../../../hooks/useDocumentsChanged";
import { useAppShell } from "../../../contexts/appShellContext";
import { formatDate, routeProgress } from "../../../utils/documents";

const PAGE_SIZE = 20;

const TAB_DESCRIPTIONS = {
    uploads: "Documents you've uploaded and where they are in the approval process.",
    department: "Documents routed to your department.",
    downloads: "Documents you've downloaded, most recent first.",
};

const FILTERS = [
    { value: "all", label: "All statuses" },
    { value: "ROUTED", label: "In review" },
    { value: "FAILED_ROUTING", label: "Needs routing" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
];

const progressTone = { APPROVED: "green", REJECTED: "rose", FAILED_ROUTING: "amber" };

const progressLabel = (doc) => {
    switch (doc.documentStatus) {
        case "FAILED_ROUTING":
            return "Pick a department";
        case "APPROVED":
            return "Approved";
        case "REJECTED":
            return "Rejected";
        default:
            return doc.routedToEmployees?.length ? `With ${doc.routedToEmployees.join(", ")}` : "In review";
    }
};

const Th = ({ children, className = "" }) => (
    <th className={`px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 text-left text-xs font-semibold text-slate-400 whitespace-nowrap ${className}`}>{children}</th>
);
const Td = ({ children, className = "" }) => <td className={`px-4 py-3 border-b border-slate-100 align-middle ${className}`}>{children}</td>;

const DocTitle = ({ id, title, sub }) => (
    <div className="flex items-center gap-3 min-w-0">
        <span className="grid place-items-center w-[30px] h-[30px] shrink-0 rounded-lg bg-indigo-50 text-indigo-600">
            <FileText size={16} />
        </span>
        <div className="min-w-0">
            {id != null ? (
                <Link to={`/documents/${id}`} className="block truncate font-semibold hover:text-indigo-700">
                    {title}
                </Link>
            ) : (
                <span className="block truncate font-semibold">{title}</span>
            )}
            {sub && <div className="text-[12.5px] text-slate-400">{sub}</div>}
        </div>
    </div>
);

const DownloadAgain = ({ item }) => {
    const { downloadDocument, loading } = useDownloadDocument();
    if (item.documentId == null || item.versionId == null) return null;
    return <IconButton icon={Download} label={`Download ${item.documentTitle} again`} disabled={loading} onClick={() => downloadDocument(item.documentId, item.versionId, item.documentTitle)} />;
};

const DocumentsPage = () => {
    const [params, setParams] = useSearchParams();
    const { isRegular, openNewDocument } = useAppShell();
    const tab = ["department", "downloads"].includes(params.get("tab")) ? params.get("tab") : "uploads";
    const [page, setPage] = useState(0);
    const [filter, setFilter] = useState("all");
    const [query, setQuery] = useState("");

    useEffect(() => {
        setPage(0);
        setFilter("all");
        setQuery("");
    }, [tab]);

    const uploads = useDocumentUploads(tab === "uploads" ? page : 0, PAGE_SIZE);
    const department = useRoutedToDepartment(tab === "department" ? page : 0, PAGE_SIZE);
    const downloads = useDownloadEmployee();
    useDocumentsChanged(() => {
        uploads.refresh();
        department.refresh();
        downloads.refresh();
    });

    const source = tab === "uploads" ? uploads : tab === "department" ? department : null;
    const downloadList = useMemo(
        () => [...(downloads.data ?? [])].sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt)),
        [downloads.data]
    );

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (tab === "downloads") return downloadList.filter((d) => (d.documentTitle ?? "").toLowerCase().includes(q));
        return source.content.filter((d) => (filter === "all" || d.documentStatus === filter) && (d.title ?? "").toLowerCase().includes(q));
    }, [tab, source, downloadList, filter, query]);

    const loading = tab === "downloads" ? downloads.loading : source.loading;
    const error = tab === "downloads" ? downloads.error : source.error;
    const retry = tab === "downloads" ? downloads.refresh : source.refresh;
    const count = (hook, value) => (hook.loading || hook.error ? undefined : value);

    return (
        <Page
            title="Documents"
            description={TAB_DESCRIPTIONS[tab]}
            actions={
                <Button variant="primary" icon={Plus} onClick={openNewDocument}>
                    New document
                </Button>
            }
        >
            <Segmented
                stretch
                className="mb-5"
                label="Document lists"
                value={tab}
                onChange={(value) => setParams(value === "uploads" ? {} : { tab: value })}
                options={[
                    { value: "uploads", label: "My uploads", icon: Upload, count: count(uploads, uploads.totalElements) },
                    { value: "department", label: "My department", icon: Building2, count: count(department, department.totalElements) },
                    { value: "downloads", label: "Downloaded", icon: Download, count: count(downloads, downloads.data?.length ?? 0) },
                ]}
            />

            <Card className="overflow-visible">
                <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 border-b border-slate-200">
                    {tab !== "downloads" && (
                        <label className="relative inline-flex items-center">
                            <span className="sr-only">Filter by status</span>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className={`appearance-none h-8 pl-3 pr-8 rounded-lg border text-[13px] font-medium cursor-pointer transition focus:outline-none focus:ring-[3px] focus:ring-indigo-500/20 ${
                                    filter === "all" ? "bg-white border-slate-200 text-slate-700 hover:border-slate-300" : "bg-indigo-50 border-indigo-200 text-indigo-700"
                                }`}
                            >
                                {FILTERS.map((f) => (
                                    <option key={f.value} value={f.value}>
                                        {f.value === "all" ? f.label : `Status: ${f.label}`}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={15} className="absolute right-2.5 pointer-events-none text-slate-400" />
                        </label>
                    )}
                    <label className="flex items-center gap-2 h-8 w-64 ml-auto px-2.5 rounded-lg border border-slate-200 bg-white text-slate-400 transition focus-within:border-indigo-500 focus-within:ring-[3px] focus-within:ring-indigo-500/20">
                        <Search size={15} />
                        <span className="sr-only">Search by title</span>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search by title"
                            className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[13px] text-slate-900 placeholder:text-slate-400"
                        />
                    </label>
                </div>
                {loading ? (
                    <Loading label="Loading documents…" />
                ) : error ? (
                    <LoadError error={error} what="these documents" onRetry={retry} />
                ) : rows.length === 0 ? (
                    query || filter !== "all" ? (
                        <EmptyState icon={Search} title="No documents match">Try another filter or search.</EmptyState>
                    ) : tab === "uploads" ? (
                        <EmptyState icon={FolderOpen} title="Upload your first document" action={<Button variant="primary" icon={Plus} onClick={openNewDocument}>New document</Button>}>
                            Flowdesk routes it to the right department and tracks it until it's approved.
                        </EmptyState>
                    ) : tab === "department" ? (
                        <EmptyState icon={FolderOpen} title="Nothing routed to your department yet" />
                    ) : (
                        <EmptyState icon={Download} title="No downloads yet">Documents you download will be listed here.</EmptyState>
                    )
                ) : (
                    <div>
                        <table className="w-full border-collapse">
                            <thead>
                                {tab === "uploads" && (
                                    <tr>
                                        <Th>Document</Th>
                                        <Th>Status</Th>
                                        <Th className="hidden lg:table-cell">Progress</Th>
                                        <Th className="hidden lg:table-cell">Uploaded</Th>
                                        <Th className="w-[90px]" />
                                    </tr>
                                )}
                                {tab === "department" && (
                                    <tr>
                                        <Th>Document</Th>
                                        <Th>Status</Th>
                                        <Th className="hidden lg:table-cell">Uploader</Th>
                                        <Th className="hidden lg:table-cell">Uploaded</Th>
                                        <Th className="w-[90px]" />
                                    </tr>
                                )}
                                {tab === "downloads" && (
                                    <tr>
                                        <Th>Document</Th>
                                        <Th>Version</Th>
                                        <Th>Downloaded</Th>
                                        <Th className="w-[90px]" />
                                    </tr>
                                )}
                            </thead>
                            <tbody>
                                {tab === "uploads" &&
                                    rows.map((doc) => (
                                        <tr key={doc.documentId} className="transition-colors hover:bg-slate-50/70">
                                            <Td><DocTitle id={doc.documentId} title={doc.title} sub={doc.currentVersion} /></Td>
                                            <Td><StatusBadge status={doc.documentStatus} /></Td>
                                            <Td className="hidden lg:table-cell">
                                                <ProgressSteps value={routeProgress(doc.documentStatus)} tone={progressTone[doc.documentStatus]} label={progressLabel(doc)} />
                                            </Td>
                                            <Td className="hidden lg:table-cell text-slate-600">{formatDate(doc.uploadedDateTime)}</Td>
                                            <Td>
                                                <div className="flex justify-end gap-0.5">
                                                    <DownloadIconButton document={doc} />
                                                    <DocumentMenu document={doc} canEdit={doc.documentStatus === "ROUTED"} canDownload={false} />
                                                </div>
                                            </Td>
                                        </tr>
                                    ))}
                                {tab === "department" &&
                                    rows.map((doc) => (
                                        <tr key={doc.documentId} className="transition-colors hover:bg-slate-50/70">
                                            <Td><DocTitle id={doc.documentId} title={doc.title} sub={doc.currentVersion} /></Td>
                                            <Td><StatusBadge status={doc.documentStatus} /></Td>
                                            <Td className="hidden lg:table-cell text-slate-600"><Person name={doc.uploadedByEmployee} /></Td>
                                            <Td className="hidden lg:table-cell text-slate-600">{formatDate(doc.uploadedDateTime)}</Td>
                                            <Td>
                                                <div className="flex justify-end gap-0.5">
                                                    {!isRegular && <DownloadIconButton document={doc} />}
                                                    <DocumentMenu document={doc} canDownload={false} />
                                                </div>
                                            </Td>
                                        </tr>
                                    ))}
                                {tab === "downloads" &&
                                    rows.map((item) => (
                                        <tr key={item.downloadId} className="transition-colors hover:bg-slate-50/70">
                                            <Td><DocTitle id={item.documentId} title={item.documentTitle} /></Td>
                                            <Td className="text-slate-600">{item.versionNumber}</Td>
                                            <Td className="text-slate-600">{formatDate(item.downloadedAt, true)}</Td>
                                            <Td><div className="flex justify-end"><DownloadAgain item={item} /></div></Td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {source && <Pagination page={page} totalPages={source.totalPages} onChange={setPage} />}
            </Card>
        </Page>
    );
};

export default DocumentsPage;
