import documentRepository from "../../repository/documentRepository";
import useDocumentPage from "./useDocumentPage";

const useDocumentUploads = (page = 0, size = 7) =>
    useDocumentPage(documentRepository.getUploadedByEmployee, page, size);

export default useDocumentUploads;
