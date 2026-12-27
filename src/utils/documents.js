// Shared helpers for document data coming from the API.

export const STATUS = {
    WAITING: "WAITING", // routed to the signed-in user, not decided yet (inbox only)
    ROUTED: "ROUTED",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    FAILED_ROUTING: "FAILED_ROUTING",
};

const statusMeta = {
    WAITING: { label: "Waiting for you", tone: "amber" },
    ROUTED: { label: "In review", tone: "violet" },
    APPROVED: { label: "Approved", tone: "green" },
    REJECTED: { label: "Rejected", tone: "rose" },
    FAILED_ROUTING: { label: "Needs routing", tone: "orange" },
};

export const getStatusMeta = (status) =>
    statusMeta[status] ?? {
        label: status ? status.charAt(0) + status.slice(1).toLowerCase().replaceAll("_", " ") : "Unknown",
        tone: "slate",
    };

// How far a document is through upload → routed → in review → decision.
export const routeProgress = (status) => {
    switch (status) {
        case STATUS.FAILED_ROUTING:
            return 1;
        case STATUS.ROUTED:
        case STATUS.WAITING:
            return 3;
        case STATUS.APPROVED:
        case STATUS.REJECTED:
            return 4;
        default:
            return 1;
    }
};

// Download URLs look like /documents/{documentId}/versions/{versionId}/download
export const versionIdFromUrl = (url) => {
    if (!url) return null;
    const part = url.split("/versions/")[1];
    return part ? part.split("/")[0] : null;
};

export const formatDate = (iso, withTime = false) => {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        ...(withTime && { hour: "2-digit", minute: "2-digit" }),
    });
};

export const timeAgo = (iso) => {
    if (!iso) return null;
    const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (Number.isNaN(seconds)) return null;
    const units = [
        ["year", 31536000],
        ["month", 2592000],
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
    ];
    for (const [unit, size] of units) {
        const value = Math.floor(seconds / size);
        if (value >= 1) return `${value} ${unit}${value > 1 ? "s" : ""} ago`;
    }
    return "just now";
};

const LONG_WAIT_DAYS = 5;

// How long a document has been waiting, in calendar days: { label: "6 days", long: true }.
export const waitingTime = (iso, now = new Date()) => {
    const since = new Date(iso ?? NaN);
    if (Number.isNaN(since.getTime())) return null;
    const midnight = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const days = Math.max(0, Math.round((midnight(now) - midnight(since)) / 86400000));
    return { label: days === 0 ? "today" : `${days} day${days === 1 ? "" : "s"}`, long: days >= LONG_WAIT_DAYS };
};

export const initials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "?";
