import { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { IconButton } from "./Button";

// Dropdown menu. `items` is [{ label, icon?, onClick, danger? } | "divider"].
const Menu = ({ items, label = "More actions", trigger, align = "right", placement = "bottom" }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!open) return;
        const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        document.addEventListener("mousedown", close);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", close);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const position = `${placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5"} ${align === "right" ? "right-0" : "left-0"}`;

    return (
        <div className="relative" ref={ref}>
            {trigger ? (
                trigger({ open, toggle: () => setOpen((o) => !o) })
            ) : (
                <IconButton
                    icon={MoreHorizontal}
                    label={label}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    onClick={(e) => {
                        e.stopPropagation();
                        setOpen((o) => !o);
                    }}
                />
            )}
            {open && (
                <div role="menu" className={`absolute z-30 min-w-[200px] p-1.5 bg-white border border-slate-200 rounded-[10px] shadow-pop animate-menu-in ${position}`}>
                    {items.filter(Boolean).map((item, i) =>
                        item === "divider" ? (
                            <hr key={i} className="my-1 mx-0.5 border-slate-100" />
                        ) : (
                            <button
                                key={item.label}
                                type="button"
                                role="menuitem"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setOpen(false);
                                    item.onClick();
                                }}
                                className={`flex items-center gap-2.5 w-full h-[34px] px-2.5 rounded-md text-[13.5px] font-medium text-left transition-colors hover:bg-slate-100 ${item.danger ? "text-rose-700" : "text-slate-900"}`}
                            >
                                {item.icon && <item.icon size={16} className={item.danger ? "text-rose-600" : "text-slate-400"} />}
                                {item.label}
                            </button>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default Menu;
