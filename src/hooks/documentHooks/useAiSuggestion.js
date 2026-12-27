import { useEffect, useState } from "react";
import documentRepository from "../../repository/documentRepository";

const ASK_EVERY_MS = 1500;
const GIVE_UP_AFTER_MS = 10000;

const CHECKING = { status: "CHECKING" }; // we don't know yet whether the AI is on
const NONE = { status: "NONE" }; // no help from the AI: off, too slow or broken

// Reads the saved suggestion for this document. This never asks the AI: the backend does that once, after the upload.
// `wait` is for the moment right after the upload, when the answer is still on its way.
// Returns the status CHECKING, WAITING, READY (with departmentKey and message) or NONE.
const useAiSuggestion = (documentId, wait) => {
    const [suggestion, setSuggestion] = useState(CHECKING);

    useEffect(() => {
        setSuggestion(CHECKING);
        if (!documentId) return;

        let stopped = false;
        let nextAsk;

        const finish = (result) => {
            stopped = true;
            clearTimeout(nextAsk);
            clearTimeout(giveUp);
            setSuggestion(result);
        };
        // Also covers a request that never gets an answer.
        const giveUp = setTimeout(() => finish(NONE), GIVE_UP_AFTER_MS);

        const ask = async () => {
            let answer = null;
            try {
                answer = await documentRepository.getAiSuggestion(documentId);
            } catch {
                // Not worth a message: the person can choose without the AI.
            }
            if (stopped) return;

            if (answer?.status === "WAITING" && wait) {
                setSuggestion(answer);
                nextAsk = setTimeout(ask, ASK_EVERY_MS);
            } else {
                finish(answer?.status === "READY" ? answer : NONE);
            }
        };
        ask();

        return () => {
            stopped = true;
            clearTimeout(nextAsk);
            clearTimeout(giveUp);
        };
    }, [documentId, wait]);

    return suggestion;
};

export default useAiSuggestion;
