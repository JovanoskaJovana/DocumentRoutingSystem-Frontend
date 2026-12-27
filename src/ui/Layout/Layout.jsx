import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { ChevronRight, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import AppSidebar from "./AppSidebar";
import NewDocumentDialog from "../NewDocument/NewDocumentDialog";
import { IconButton } from "../components/Button";
import AppShellContext from "../../contexts/appShellContext";
import useAuth from "../../hooks/useAuth";
import useAutoRefresh from "../../hooks/useAutoRefresh";
import useDocumentsChanged from "../../hooks/useDocumentsChanged";
import useMediaQuery from "../../hooks/useMediaQuery";
import documentRepository from "../../repository/documentRepository";

const titleFromPath = (pathname) => {
    if (pathname === "/") return "Home";
    if (pathname.startsWith("/to-approve")) return "To approve";
    if (pathname.startsWith("/my-documents")) return "My documents";
    if (pathname.startsWith("/department-documents")) return "Department documents";
    if (pathname.startsWith("/documents")) return "Document";
    if (pathname.startsWith("/suggestions")) return "Keyword suggestions";
    if (pathname.startsWith("/employees")) return "Employees";
    if (pathname.startsWith("/departments")) return "Departments";
    if (pathname.startsWith("/department/documents")) return "Department documents";
    return "";
};

const SIDEBAR_KEY = "flowdesk.sidebar";
const isSmallScreen = () => window.matchMedia("(max-width: 767px)").matches;

const Layout = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [crumbs, setCrumbs] = useState(null);
    const [newDocument, setNewDocument] = useState({ open: false, file: null });
    const [inboxCount, setInboxCount] = useState(0);

    const isAdmin = user?.role === "ADMIN";
    const isRegular = user?.employeeType === "REGULAR";
    const canApprove = !isAdmin && !isRegular;

    const refreshInboxCount = useCallback(async () => {
        if (!canApprove) return;
        try {
            const data = await documentRepository.getRoutedToEmployeeInbox(0, 1);
            setInboxCount(data?.totalElements ?? 0);
        } catch {
            // Keep the last known number. A 0 would say "nothing is waiting", and we don't know that.
        }
    }, [canApprove]);

    useEffect(() => {
        refreshInboxCount();
    }, [refreshInboxCount]);
    useDocumentsChanged(refreshInboxCount);
    useAutoRefresh(refreshInboxCount);

    useEffect(() => setCrumbs(null), [location.pathname]);

    // `?new=1` (used by the old /upload URL) opens the New document dialog.
    useEffect(() => {
        if (!isAdmin && new URLSearchParams(location.search).get("new") === "1") setNewDocument({ open: true, file: null });
    }, [location.search, isAdmin]);

    // Desktop: the sidebar collapses to an icon rail, and the choice is remembered.
    // Small screens: the sidebar opens as a drawer over the page.
    const [sidebarOpen, setSidebarOpen] = useState(() => {
        try {
            return localStorage.getItem(SIDEBAR_KEY) !== "closed";
        } catch {
            return true;
        }
    });
    const [drawerOpen, setDrawerOpen] = useState(false);
    // In a narrower window the list and the document need the space, so the sidebar shows only icons.
    const roomForSidebar = useMediaQuery("(min-width: 1080px)");
    const collapsed = !sidebarOpen || !roomForSidebar;

    const toggleSidebar = useCallback(() => {
        if (isSmallScreen()) return setDrawerOpen((open) => !open);
        setSidebarOpen((open) => {
            try {
                localStorage.setItem(SIDEBAR_KEY, open ? "closed" : "open");
            } catch {
                // storage unavailable; keep the in-memory state
            }
            return !open;
        });
    }, []);

    useEffect(() => setDrawerOpen(false), [location.pathname]);

    useEffect(() => {
        const onKey = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
                e.preventDefault();
                toggleSidebar();
            }
            if (e.key === "Escape") setDrawerOpen(false);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [toggleSidebar]);

    const shell = useMemo(
        () => ({ inboxCount, refreshInboxCount, openNewDocument: (file = null) => setNewDocument({ open: true, file }), canApprove, isRegular, isAdmin, toggleSidebar }),
        [inboxCount, refreshInboxCount, canApprove, isRegular, isAdmin, toggleSidebar]
    );

    // Older screens call setPageTitle(text); newer ones pass breadcrumbs.
    const outletContext = useMemo(() => ({ setCrumbs, setPageTitle: (title) => setCrumbs(title ? [{ label: title }] : null) }), []);
    const trail = crumbs ?? [{ label: titleFromPath(location.pathname) }];
    const SidebarIcon = sidebarOpen ? PanelLeftClose : PanelLeftOpen;

    return (
        <AppShellContext.Provider value={shell}>
            <div className="flex h-screen">
                <div className={`hidden md:block shrink-0 overflow-hidden transition-[width] duration-200 ${collapsed ? "w-[68px]" : "w-[236px]"}`}>
                    <AppSidebar collapsed={collapsed} />
                </div>

                {drawerOpen && (
                    <div className="md:hidden fixed inset-0 z-40 flex bg-slate-900/40 animate-fade-in" onMouseDown={(e) => e.target === e.currentTarget && setDrawerOpen(false)}>
                        <div className="h-full shadow-pop animate-pop-in">
                            <AppSidebar />
                        </div>
                    </div>
                )}

                <main className="flex flex-col flex-1 min-w-0">
                    {/* Employee pages have their own title, so on a big screen they need no bar on top. */}
                    <header className={`flex items-center gap-2 h-[60px] shrink-0 px-4 md:px-5 bg-white/80 backdrop-blur border-b border-slate-200 ${isAdmin ? "" : "md:hidden"}`}>
                        <IconButton
                            icon={SidebarIcon}
                            className="md:hidden"
                            label={sidebarOpen ? "Collapse sidebar (Ctrl+B)" : "Expand sidebar (Ctrl+B)"}
                            aria-expanded={sidebarOpen}
                            onClick={toggleSidebar}
                        />
                        <span className="md:hidden w-px h-5 bg-slate-200" aria-hidden="true" />
                        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 pl-1 text-slate-400">
                            {trail.map((crumb, i) => (
                                <span key={i} className="flex items-center gap-1.5 min-w-0">
                                    {i > 0 && <ChevronRight size={14} />}
                                    {crumb.to ? (
                                        <Link to={crumb.to} className="hover:text-slate-900">
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <b className="truncate font-semibold text-slate-900">{crumb.label}</b>
                                    )}
                                </span>
                            ))}
                        </nav>
                    </header>

                    <div className="flex-1 min-h-0 overflow-auto">
                        <Outlet context={outletContext} />
                    </div>
                </main>
            </div>
            <NewDocumentDialog {...newDocument} onClose={() => setNewDocument({ open: false, file: null })} />
        </AppShellContext.Provider>
    );
};

export default Layout;
