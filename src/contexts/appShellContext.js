import { createContext, useContext } from "react";

// Shared by everything inside the signed-in layout:
// { inboxCount, refreshInboxCount, openNewDocument(file?), canApprove, isRegular, isAdmin }
const AppShellContext = createContext(null);

export const useAppShell = () => useContext(AppShellContext);

export default AppShellContext;
