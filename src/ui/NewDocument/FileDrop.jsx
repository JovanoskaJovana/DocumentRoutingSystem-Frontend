import { useState } from "react";
import { Upload } from "lucide-react";

// Used on Home and in the first step of the dialog. The dialog checks the file.
const FileDrop = ({ onFile, className = "" }) => {
    const [dragging, setDragging] = useState(false);
    return (
        <label
            onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (e.dataTransfer.files?.[0]) onFile(e.dataTransfer.files[0]);
            }}
            className={`flex flex-col items-center justify-center gap-1 px-4 py-5 rounded-lg border-[1.5px] border-dashed text-center cursor-pointer transition-colors focus-within:ring-[3px] focus-within:ring-indigo-500/25 ${
                dragging ? "border-indigo-700 bg-tint" : "border-indigo-300 bg-[#F8F8FE] hover:border-indigo-700 hover:bg-tint"
            } ${className}`}
        >
            <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = ""; // the same file can be chosen again
                    if (file) onFile(file);
                }}
            />
            <span className="grid place-items-center w-11 h-11 mb-1.5 rounded-[10px] bg-indigo-700 text-white">
                <Upload size={21} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <b className="font-semibold">Drop a PDF here</b>
            <span className="text-[13px] text-soft">
                or <span className="font-semibold text-indigo-700">choose a file</span>, up to 10 MB
            </span>
        </label>
    );
};

export default FileDrop;
