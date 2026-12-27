# Redesign v3 — what's missing

The new Flowdesk UI (Home, Inbox, Documents, document page, New document dialog, Login) is built on the
`feature/redesign-v3` branch using the API as it exists today. This note tracks what the design needs that the
API doesn't provide yet, so we can add it over time. Items are roughly in priority order.

Status legend: ⬜ not started · 🟨 partly covered in the UI · ✅ done

## Backend (API) work

| # | What | Why the UI needs it | Today in the UI |
|---|------|--------------------|-----------------|
| 1 | ⬜ **Comment on approve/reject** — accept a `note` on `PUT /documents/{id}/approve` and `/reject`, store it on the action | Approvers should explain a rejection so the uploader knows what to fix | Reject asks for confirmation but can't send a reason |
| 2 | ⬜ **Dates on list items** — `routedAt` (when it reached me) and `decidedAt` on inbox/history items; a timestamp on document actions | "Waiting 4 days", oldest-first sorting, dates in the activity timeline | Uses `uploadedDateTime` when present; activity shows dates only if the action has one |
| 3 | ⬜ **Dashboard stats endpoint** — counts per status, approved this month, average approval time | Home summary cards | Counts are computed from the first 50 uploads only |
| 4 | ⬜ **Server-side search and status filter** on `uploadedDocuments`, `routedToMyDepartment`, inbox and history | Searching or filtering across all pages | Search and filters only apply to the page that's loaded (20 items) |
| 5 | ⬜ **Document detail DTO** — make `GET /documents/{id}` return title, status, current version, uploader, uploaded date, department and approvers | Header, route timeline and details panel on the document page | Fields are read defensively; missing ones show "—" |
| 6 | ⬜ **Inline preview endpoint** that doesn't record a download (or a flag to skip logging) | Previewing a PDF inside the Inbox and the document page | **Urgent:** the preview now loads automatically in both places, so every view is logged as a download and inflates the Downloads list |
| 7 | ⬜ **Routing result details** — return the department (and confidence) when routing succeeds | "Sent to Finance" confirmation; showing a suggestion before sending | Shows "Flowdesk routed it automatically" |
| 8 | ⬜ **Per-approver state** — who must approve and each person's decision | Approver list with Pending/Approved per person, "Send a reminder" | Shows `routedToEmployees` with the document's overall status |
| 9 | ⬜ **Activity feed** across documents (routed to me, decisions on my uploads, routing failures) | "Recent activity" on Home | Home shows "Recently reviewed by you" instead |
| 10 | ⬜ **Notifications** (in-app bell, optional email) and **reminders** to approvers | Knowing when something needs you without opening the app | Sidebar badge with the inbox count only |
| 11 | ⬜ **Undo or grace period** for approve/reject | Recovering from a mis-click | Reject has a confirmation dialog; approve is immediate |
| 12 | ⬜ **Global search** endpoint (title, uploader, department) | Ctrl K search in the top bar | Not shown |
| 13 | ⬜ **Profile data in the token** — `lastName` and department name | Sidebar profile ("Finance · Signatory"), department shortcuts | Shows first name (and last name if present) and role |
| 14 | ⬜ **My downloads DTO** — always include `documentId` and `versionId` | Linking to the document and downloading again | Link and "download again" only appear when the IDs are present |

## Frontend follow-ups

- ⬜ **Admin screens** (keyword suggestions, employees, departments, department documents) still use the old styling inside the new layout. Restyle them with the shared components in `src/ui/components`.
- 🟨 **Mobile layout** — below 768px the sidebar opens as a drawer from the top-bar button. Tables still hide some columns rather than switching to a card layout, and nothing has been tested on a real phone.
- ⬜ **Brand assets** — the sidebar uses an inline SVG version of the logo mark; update `Logo.png`, the favicon (`/vite.svg`) and other assets to match.
- ⬜ **Self-host Inter** instead of loading it from Google Fonts.
- ⬜ **Tests** — there are no component tests; start with the New document flow and Inbox decisions.
- ⬜ **Lint config** — `no-unused-vars` flags components used only in JSX (e.g. `icon: Icon` props). Add `argsIgnorePattern: "^[A-Z]"` or the React ESLint plugin.

## Bugs found while building (not fixed in this branch)

- ⬜ `src/providers/authProvider.jsx` — `isExpired` compares `exp` (seconds) with `Date.now()` (milliseconds) and the comparison is inverted, so an expired token is never detected on the client. Should be `payload.exp * 1000 <= Date.now()`.
- ⬜ `src/hooks/useDepartments.js` — references an undefined `error` variable (lines 65 and 74) and calls `useCallback` without a dependency array.

## Fixed in this branch

- ✅ `ToastContainer` was never rendered, so error toasts from the axios interceptor didn't show. It's now in `App.jsx`.
- ✅ Data requests (GET) time out after 30 s. While waiting, each panel shows a spinner; on a timeout, server error or unreachable server it shows "Failed to load" with Retry. Failed reads no longer raise toasts; failed actions (approve, upload, …) still do.
- ✅ `useDocumentVersions` returned the hook itself as `refresh`; it now returns the fetch function.
- ✅ Old URLs (`/history`, `/uploads`, `/upload`, `/department`, `/downloads`, `/documents/:id/actions|versions|downloads|edit`) redirect to their new places.
