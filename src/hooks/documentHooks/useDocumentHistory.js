import documentRepository from "../../repository/documentRepository";
import useDocumentPage from "./useDocumentPage";

const useDocumentHistory = (page = 0, size = 7, enabled = true) =>
    useDocumentPage(documentRepository.getRoutedToEmployeeHistory, page, size, enabled);

export default useDocumentHistory;
