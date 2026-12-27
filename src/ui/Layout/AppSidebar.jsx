import { NavLink, useNavigate } from "react-router";
import { Building2, ChevronsUpDown, FolderOpen, Home, Inbox, Lightbulb, LogOut, PanelLeftClose, Plus, Users } from "lucide-react";
import Logo from "./Logo";
import Avatar from "../components/Avatar";
import Menu from "../components/Menu";
import useAuth from "../../hooks/useAuth";
import authRepository from "../../repository/authRepository";
import { useAppShell } from "../../contexts/appShellContext";

const employeeNav = (canApprove) => [
    { to: "/", label: "Home", icon: Home, end: true },
    canApprove && { to: "/inbox", label: "Inbox", icon: Inbox, badge: "inbox" },
    { to: "/documents", label: "Documents", icon: FolderOpen },
];

const adminNav = [
    { to: "/suggestions", label: "Keyword suggestions", icon: Lightbulb },
    { to: "/department/documents", label: "Department documents", icon: FolderOpen },
    { to: "/employees", label: "Employees", icon: Users },
    { to: "/departments", label: "Departments", icon: Building2 },
];

// `collapsed` shows an icon-only rail; labels move to tooltips.
const AppSidebar = ({ collapsed = false }) => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { inboxCount, openNewDocument, canApprove, isAdmin, isRegular, toggleSidebar } = useAppShell();

    const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.sub || "Signed in";
    const roleLabel = isAdmin ? "Administrator" : isRegular ? "Employee" : "Signatory";
    const items = (isAdmin ? adminNav : employeeNav(canApprove)).filter(Boolean);

    const handleLogout = () => {
        authRepository
            .logout()
            .catch((error) => console.log(error))
            .finally(() => {
                logout();
                navigate("/login");
            });
    };

    return (
        <aside className={`flex flex-col h-full gap-1 pt-4 pb-3 bg-sidebar border-r border-slate-200 ${collapsed ? "w-[68px] items-center px-2" : "w-[248px] px-3"}`}>
            <div className={`flex items-center pt-1 pb-4 ${collapsed ? "justify-center" : "justify-between pl-2"}`}>
                <Logo withText={!collapsed} />
                {!collapsed && (
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        aria-label="Collapse sidebar"
                        title="Collapse sidebar (Ctrl+B)"
                        className="grid place-items-center w-8 h-8 rounded-lg text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                    >
                        <PanelLeftClose size={18} strokeWidth={1.8} />
                    </button>
                )}
            </div>

            {!isAdmin && (
                <button
                    type="button"
                    onClick={openNewDocument}
                    aria-label="New document"
                    title={collapsed ? "New document" : undefined}
                    className={`flex items-center justify-center gap-2 h-[38px] mb-3.5 rounded-[9px] bg-indigo-600 text-white font-semibold shadow-primary transition hover:bg-indigo-700 active:scale-[.98] ${
                        collapsed ? "w-[38px]" : "w-full"
                    }`}
                >
                    <Plus size={collapsed ? 18 : 16} strokeWidth={2.2} />
                    {!collapsed && "New document"}
                </button>
            )}

            <nav aria-label="Main" className={`flex flex-col gap-0.5 ${collapsed ? "items-center" : ""}`}>
                {items.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        title={collapsed ? item.label : undefined}
                        aria-label={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                            `relative flex items-center gap-2.5 h-9 rounded-lg font-medium transition-colors ${collapsed ? "w-10 justify-center" : "px-2.5"} ${
                                isActive ? "bg-white text-slate-900 shadow-card ring-1 ring-slate-200" : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon size={18} strokeWidth={1.8} className={isActive ? "text-indigo-600" : ""} />
                                {!collapsed && item.label}
                                {item.badge === "inbox" && inboxCount > 0 && (
                                    <span
                                        className={`grid place-items-center rounded-full bg-indigo-600 text-white font-semibold ${
                                            collapsed ? "absolute -top-1 -right-1 min-w-4 h-4 px-1 text-[10px] ring-2 ring-sidebar" : "ml-auto min-w-5 h-5 px-1.5 text-[11.5px]"
                                        }`}
                                    >
                                        {inboxCount}
                                    </span>
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="mt-auto">
                <Menu
                    placement="top"
                    align="left"
                    items={[{ label: "Log out", icon: LogOut, danger: true, onClick: handleLogout }]}
                    trigger={({ open, toggle }) => (
                        <button
                            type="button"
                            aria-haspopup="menu"
                            aria-expanded={open}
                            aria-label={collapsed ? `${fullName}, account menu` : undefined}
                            title={collapsed ? fullName : undefined}
                            onClick={toggle}
                            className={`flex items-center gap-2.5 rounded-[10px] text-left transition-colors hover:bg-slate-200/50 ${collapsed ? "p-1" : "w-full p-2"}`}
                        >
                            <Avatar name={fullName} size="md" />
                            {!collapsed && (
                                <>
                                    <span className="flex-1 min-w-0">
                                        <b className="block truncate text-[13.5px] font-semibold">{fullName}</b>
                                        <span className="text-xs text-slate-400">{roleLabel}</span>
                                    </span>
                                    <ChevronsUpDown size={16} className="text-slate-400" />
                                </>
                            )}
                        </button>
                    )}
                />
            </div>
        </aside>
    );
};

export default AppSidebar;
