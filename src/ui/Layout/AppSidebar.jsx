import { NavLink, useLocation, useNavigate } from "react-router";
import { Building2, ChevronsUpDown, Folder, FolderOpen, Home, Inbox, Lightbulb, LogOut, PanelLeftClose, PanelLeftOpen, Send, Users } from "lucide-react";
import Logo from "./Logo";
import Avatar from "../components/Avatar";
import Menu from "../components/Menu";
import useAuth from "../../hooks/useAuth";
import authRepository from "../../repository/authRepository";
import { useAppShell } from "../../contexts/appShellContext";

// The label, the URL and the page's file name always match.
const employeeNav = (canApprove) => [
    { to: "/", label: "Home", icon: Home, end: true },
    canApprove && { to: "/to-approve", label: "To approve", icon: Inbox, badge: true },
    { to: "/my-documents", label: "My documents", icon: Send },
    { to: "/department-documents", label: "Department documents", icon: Folder },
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
    const location = useLocation();
    const { user, logout } = useAuth();
    const { inboxCount, canApprove, isAdmin, toggleSidebar } = useAppShell();

    const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.sub || "Signed in";
    const items = (isAdmin ? adminNav : employeeNav(canApprove)).filter(Boolean);
    const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
    const toggleLabel = `${collapsed ? "Expand" : "Collapse"} sidebar`;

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
        <aside className={`flex flex-col h-full pt-4 pb-3 bg-sidebar border-r border-line ${collapsed ? "w-[68px] items-center px-2" : "w-[236px] px-2.5"}`}>
            <div className={`flex items-center h-9 mb-5 ${collapsed ? "" : "pl-2.5"}`}>
                <Logo withText={!collapsed} />
            </div>

            <nav aria-label="Main" className={`flex flex-col gap-1 ${collapsed ? "items-center" : ""}`}>
                {items.map((item) => {
                    const count = item.badge ? inboxCount : 0;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            title={collapsed ? item.label : undefined}
                            aria-label={collapsed ? (count > 0 ? `${item.label}, ${count} waiting` : item.label) : undefined}
                            className={({ isActive }) =>
                                `relative flex items-center gap-3 h-10 rounded-md text-sm transition-colors ${collapsed ? "w-11 justify-center" : "px-3"} ${
                                    isActive ? "bg-tint text-indigo-700 font-semibold" : "font-medium hover:bg-slate-100"
                                }`
                            }
                        >
                            <item.icon size={18} strokeWidth={1.8} className={`shrink-0 ${location.pathname.startsWith(item.to) && (item.to !== "/" || location.pathname === "/") ? "" : "text-soft"}`} />
                            {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
                            {count > 0 && (
                                <span
                                    className={`grid place-items-center rounded-full bg-peach text-peach-ink font-bold ${
                                        collapsed ? "absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 text-[10px]" : "ml-auto min-w-6 h-[22px] px-1.5 text-xs"
                                    }`}
                                >
                                    {count}
                                </span>
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            <div className={`flex flex-col gap-1 mt-auto ${collapsed ? "items-center" : ""}`}>
                <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label={collapsed ? toggleLabel : undefined}
                    title={`${toggleLabel} (Ctrl+B)`}
                    className={`flex items-center gap-3 h-10 rounded-md text-sm font-medium text-soft whitespace-nowrap transition-colors hover:bg-slate-100 ${collapsed ? "w-11 justify-center" : "w-full px-3"}`}
                >
                    <ToggleIcon size={18} strokeWidth={1.8} className="shrink-0" />
                    {!collapsed && toggleLabel}
                </button>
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
                            className={`flex items-center gap-2.5 min-h-11 rounded-md text-left text-sm transition-colors hover:bg-slate-100 ${collapsed ? "p-1.5" : "w-full px-2.5"}`}
                        >
                            <Avatar name={fullName} size="md" className="bg-indigo-700 text-white" />
                            {!collapsed && (
                                <>
                                    <span className="flex-1 min-w-0 truncate font-semibold">{fullName}</span>
                                    <ChevronsUpDown size={16} aria-hidden="true" />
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
