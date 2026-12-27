import useAutoRefresh from "./useAutoRefresh";
import useDocumentsChanged from "./useDocumentsChanged";

// Reloads lists quietly: after this person changes something, every minute, and when they come back to the tab.
const useKeepFresh = (...sources) => {
    const refresh = () => sources.forEach((source) => source.refresh({ silent: true }));
    useDocumentsChanged(refresh);
    useAutoRefresh(refresh);
};

export default useKeepFresh;
