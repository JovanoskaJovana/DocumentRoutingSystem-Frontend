import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, FileText } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import authRepository from "../../repository/authRepository";
import Logo from "../Layout/Logo";
import Button from "../components/Button";
import { Field, inputClass } from "../components/Modal";

const initialFormData = {
    email: "",
    password: "",
    companyCode: "",
};

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState(initialFormData);
    const [errorMessage, setErrorMessage] = useState("");
    const [invalid, setInvalid] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const { login, isLoggedIn } = useAuth();

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData({ ...formData, [name]: value });
        setInvalid((fields) => fields.filter((f) => f !== name));
        setErrorMessage("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const missing = Object.keys(initialFormData).filter((key) => !formData[key].trim());
        if (missing.length) {
            setInvalid(missing);
            setErrorMessage("Enter your email, password, and company code.");
            document.getElementById(missing[0])?.focus();
            return;
        }

        setSubmitting(true);
        authRepository
            .login(formData.email, formData.password, formData.companyCode)
            .then((response) => {
                login(response.token);
                navigate("/");
            })
            .catch((error) => {
                console.log(error);
                if (error.response?.status === 401) {
                    setErrorMessage("Email, password or company code is incorrect.");
                }
            })
            .finally(() => setSubmitting(false));
    };

    useEffect(() => {
        if (!isLoggedIn) return;
        navigate("/");
    }, [isLoggedIn, navigate]);

    return (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] min-h-screen bg-white">
            <main className="flex flex-col justify-center px-6 sm:px-[clamp(24px,8vw,120px)] py-12">
                <form onSubmit={handleSubmit} noValidate className="w-full max-w-[380px]">
                    <div className="pb-10">
                        <Logo scale={1.2} />
                    </div>
                    <h1 className="text-[28px] font-bold tracking-tight">Welcome back</h1>
                    <p className="mt-1 mb-7 text-slate-600">Sign in with your work email and company code.</p>

                    <div className="flex flex-col gap-4">
                        <Field label="Work email" htmlFor="email">
                            <input id="email" name="email" type="email" autoComplete="username" placeholder="name@company.com" value={formData.email} onChange={handleChange} aria-invalid={invalid.includes("email")} className={`${inputClass} h-[42px]`} />
                        </Field>
                        <Field label="Password" htmlFor="password">
                            <input id="password" name="password" type="password" autoComplete="current-password" value={formData.password} onChange={handleChange} aria-invalid={invalid.includes("password")} className={`${inputClass} h-[42px]`} />
                        </Field>
                        <Field label="Company code" htmlFor="companyCode">
                            <input id="companyCode" name="companyCode" autoComplete="organization" placeholder="ACME01" value={formData.companyCode} onChange={handleChange} aria-invalid={invalid.includes("companyCode")} className={`${inputClass} h-[42px]`} />
                        </Field>

                        {errorMessage && (
                            <p role="alert" className="text-[13px] text-rose-700">
                                {errorMessage}
                            </p>
                        )}

                        <Button type="submit" variant="primary" size="lg" loading={submitting} className="mt-1 h-[42px]">
                            Sign in
                        </Button>
                    </div>
                    <p className="mt-7 text-[12.5px] text-slate-400">Trouble signing in? Contact your company admin.</p>
                </form>
            </main>

            <aside
                aria-hidden="true"
                className="relative hidden lg:flex flex-col justify-end p-14 overflow-hidden text-white bg-indigo-600 bg-[radial-gradient(1200px_600px_at_80%_-10%,#818CF8_0%,transparent_60%),radial-gradient(800px_500px_at_0%_110%,#A78BFA_0%,transparent_55%)]"
            >
                <div className="absolute top-[18%] left-[12%] flex items-center gap-3 w-[320px] p-3.5 rounded-2xl bg-white/95 text-slate-900 shadow-[0_20px_50px_rgba(30,27,75,.35)]">
                    <span className="grid place-items-center w-9 h-9 rounded-[9px] bg-amber-100 text-amber-700">
                        <FileText size={18} />
                    </span>
                    <div className="flex-1">
                        <div className="font-semibold">Budget proposal</div>
                        <div className="text-[12.5px] text-slate-400">Waiting for your approval</div>
                    </div>
                </div>
                <div className="absolute top-[34%] left-[30%] flex items-center gap-3 w-[320px] p-3.5 rounded-2xl bg-white/95 text-slate-900 shadow-[0_20px_50px_rgba(30,27,75,.35)]">
                    <span className="grid place-items-center w-9 h-9 rounded-[9px] bg-emerald-100 text-emerald-700">
                        <CheckCircle2 size={18} />
                    </span>
                    <div className="flex-1">
                        <div className="font-semibold">Office lease renewal</div>
                        <div className="text-[12.5px] text-slate-400">Approved</div>
                    </div>
                </div>
                <h2 className="max-w-[440px] text-[30px] font-bold leading-tight tracking-tight">Route, review and approve documents in one place.</h2>
                <p className="max-w-[420px] mt-3 text-[15px] text-white/80">
                    Flowdesk sends every upload to the right department and keeps a full history of versions and decisions.
                </p>
            </aside>
        </div>
    );
};

export default Login;
