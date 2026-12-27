// Shared helpers for document data coming from the API.

export const STATUS = {
    ROUTED: "ROUTED",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    FAILED_ROUTING: "FAILED_ROUTING",
};

export const isDecided = (status) => status === STATUS.APPROVED || status === STATUS.REJECTED;

const LABELS = {
    WAITING: { label: "Waiting for you", tone: "orange" },
    NO_APPROVER: { label: "No approver", tone: "orange" },
    FAILED_ROUTING: { label: "Needs a department", tone: "orange" },
    ROUTED: { label: "In review", tone: "violet" },
    APPROVED: { label: "Approved", tone: "green" },
    REJECTED: { label: "Rejected", tone: "red" },
};

// What a person should read about a document. It says more than the status in the database:
// "in review" is not true when it waits for this person, or when nobody can approve it.
export const statusLabel = (doc, waitsForMe = false) => {
    if (doc.documentStatus !== STATUS.ROUTED) return LABELS[doc.documentStatus] ?? { label: doc.documentStatus, tone: "gray" };
    if (waitsForMe) return LABELS.WAITING;
    return doc.routedToEmployees?.length ? LABELS.ROUTED : LABELS.NO_APPROVER;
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

const LONG_WAIT_DAYS = 5;

// How old something is, in calendar days: { label: "6 days", sentence: "6 days ago", long: true }.
export const age = (iso, now = new Date()) => {
    const since = new Date(iso ?? NaN);
    if (Number.isNaN(since.getTime())) return { label: "—", sentence: "", long: false };
    const midnight = (date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const days = Math.max(0, Math.round((midnight(now) - midnight(since)) / 86400000));
    if (days === 0) return { label: "Today", sentence: "today", long: false };
    if (days === 1) return { label: "Yesterday", sentence: "yesterday", long: false };
    return { label: `${days} days`, sentence: `${days} days ago`, long: days >= LONG_WAIT_DAYS };
};

export const initials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "?";
