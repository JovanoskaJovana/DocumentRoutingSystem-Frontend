import { useCallback, useEffect, useState } from "react";
import documentRepository from "../../repository/documentRepository";

const initialState = {
  document: null,
  loading: true,
  error: null
};

// Bump `reloadKey` to fetch the document again (e.g. after an edit).
const useDocument = (documentId, reloadKey = 0) => {
  const [state, setState] = useState(initialState);

  const fetchDocument = useCallback(async () => {
    if (!documentId) return;

    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await documentRepository.getDocument(documentId);
      setState({ document: data, loading: false, error: null });
    } catch (error) {
      console.log("Failed to fetch document :", error);
      // Keep the document that is on the screen. Only the first load has nothing to show.
      setState(prev => ({ ...prev, loading: false, error }));
    }
  }, [documentId]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument, reloadKey]);

  return { ...state, refresh: fetchDocument };
};

export default useDocument;
