import { Fragment } from "react";
import { Check } from "lucide-react";

const NAMES = ["File", "Title", "Department"];

// Where the person is while sending a document. `current` is 1, 2 or 3, and 4 means that everything is done.
const Steps = ({ current }) => (
    <ol aria-label="Steps" className="flex items-center gap-2.5">
        {NAMES.map((name, i) => {
            const number = i + 1;
            const done = number < current;
            const active = number === current;
            return (
                <Fragment key={name}>
                    {i > 0 && <li aria-hidden="true" className={`flex-1 h-0.5 rounded-full transition-colors duration-300 ${number <= current ? "bg-indigo-700" : "bg-line"}`} />}
                    <li aria-current={active ? "step" : undefined} className="flex items-center gap-2">
                        <span
                            className={`grid place-items-center w-7 h-7 rounded-full text-[13px] font-semibold transition-colors duration-300 ${
                                done || active ? "bg-indigo-700 text-white" : "bg-white text-soft border border-slate-300"
                            }`}
                        >
                            {done ? <Check size={15} strokeWidth={2.6} aria-label="Done" /> : number}
                        </span>
                        <span className={`text-[13px] font-semibold ${active ? "text-indigo-700" : done ? "text-ink" : "text-soft"}`}>{name}</span>
                    </li>
                </Fragment>
            );
        })}
    </ol>
);

export default Steps;
