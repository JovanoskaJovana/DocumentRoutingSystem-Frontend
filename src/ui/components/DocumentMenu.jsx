import { useNavigate } from "react-router";
import { Activity, Download, ExternalLink, Layers, Pencil } from "lucide-react";
import Menu from "./Menu";
import { IconButton } from "./Button";
import useDownloadCurrent from "../../hooks/documentDownloadHooks/useDownloadCurrent";

export const DownloadIconButton = ({ document: doc }) => {
    const { download, loading } = useDownloadCurrent();
    if (!doc.currentVersionDownloadUrl) return null;
    return <IconButton icon={Download} label={`Download ${doc.title}`} disabled={loading} onClick={() => download(doc)} />;
};

const DocumentMenu = ({ document: doc, canEdit = false, canDownload = true }) => {
    const navigate = useNavigate();
    const { download } = useDownloadCurrent();
    const base = `/documents/${doc.documentId}`;

    return (
        <Menu
            label={`More for ${doc.title}`}
            items={[
                { label: "Open", icon: ExternalLink, onClick: () => navigate(base) },
                canDownload && doc.currentVersionDownloadUrl && { label: "Download", icon: Download, onClick: () => download(doc) },
                canEdit && { label: "Edit details", icon: Pencil, onClick: () => navigate(`${base}?edit=1`) },
                "divider",
                { label: "Versions", icon: Layers, onClick: () => navigate(`${base}?tab=versions`) },
                { label: "Activity", icon: Activity, onClick: () => navigate(`${base}?tab=activity`) },
                { label: "Downloads", icon: Download, onClick: () => navigate(`${base}?tab=downloads`) },
            ]}
        />
    );
};

export default DocumentMenu;
