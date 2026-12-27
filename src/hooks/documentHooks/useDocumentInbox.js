import documentRepository from "../../repository/documentRepository";
import useDocumentPage from "./useDocumentPage";

const useDocumentInbox = (page = 0, size = 7, enabled = true) =>
    useDocumentPage(documentRepository.getRoutedToEmployeeInbox, page, size, enabled);

export default useDocumentInbox;
