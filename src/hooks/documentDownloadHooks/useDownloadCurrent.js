import useDownloadDocument from "./useDownloadDocument";
import { versionIdFromUrl } from "../../utils/documents";

// Downloads the current version of a list item ({ documentId, title, currentVersionDownloadUrl }).
const useDownloadCurrent = () => {
    const { downloadDocument, loading } = useDownloadDocument();
    const download = (doc) => downloadDocument(doc.documentId, versionIdFromUrl(doc.currentVersionDownloadUrl), doc.title);
    return { download, loading };
};

export default useDownloadCurrent;
