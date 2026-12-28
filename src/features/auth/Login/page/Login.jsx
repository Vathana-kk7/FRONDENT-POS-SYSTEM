import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import googleImage from "../../../../assets/Images/google.png";
import boxesImage from "../../../../assets/Images/lang.png";
import dashboardImage from "../../../../assets/Images/no.png";
import personImage from "../../../../assets/Images/people.png";
import dotsImage from "../../../../assets/Images/small.png";

export default function Login() {
  const navigate = useNavigate();
  const { login, loading, errors, apiError, clearFieldError, handlegooglelogin } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    clearFieldError(name);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const isSuccess = await login(form);
    if (isSuccess) navigate("/dashboard", { replace: true });
  };

  return (
    <main className="min-h-[100svh] w-full bg-slate-950 p-0 md:flex md:items-center md:justify-center md:p-4">
      <div className="mx-auto grid min-h-[100svh] w-full max-w-[1440px] grid-cols-1 overflow-hidden bg-white shadow-2xl md:h-[calc(100svh-2rem)] md:min-h-[650px] md:max-h-[960px] md:grid-cols-[1.2fr_0.88fr] md:rounded-[24px]">
        <section className="relative flex h-[46svh] min-h-[350px] max-h-[470px] flex-col overflow-hidden bg-gradient-to-br from-fuchsia-600 via-violet-700 to-indigo-800 px-6 pb-5 pt-7 text-white sm:px-9 md:h-auto md:max-h-none md:min-h-0 md:px-10 md:pb-8 md:pt-9 lg:px-14 lg:pb-10 lg:pt-10">
          <img
            src={dotsImage}
            alt=""
            className="pointer-events-none absolute right-8 top-12 w-20 opacity-80 sm:right-12 sm:top-16 sm:w-24 md:right-10 md:top-12 lg:right-16 lg:top-16 lg:w-28"
          />

          <header className="relative z-10 shrink-0">
            <h1 className="text-[30px] font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
              POS <span className="text-yellow-300">SYSTEM</span>
            </h1>
            <p className="mt-1 text-xs font-medium leading-snug sm:text-sm lg:text-base">
              Manage your POS System
              <br />
              the easy way
            </p>
          </header>

          <div className="relative mx-auto my-4 min-h-0 w-full max-w-[720px] flex-1 sm:my-5 md:my-7">
            <div className="absolute inset-0 overflow-hidden rounded-2xl border-[5px] border-white/90 bg-white shadow-[0_14px_35px_rgba(27,12,85,0.3)] sm:rounded-[22px] sm:border-[7px]">
              <img
                src={dashboardImage}
                alt="POS dashboard preview"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <img
              src={boxesImage}
              alt=""
              className="pointer-events-none absolute -bottom-2 left-0 z-10 w-[27%] max-w-[190px] drop-shadow-lg sm:-bottom-4 sm:left-1 sm:w-[30%]"
            />
            <img
              src={personImage}
              alt=""
              className="pointer-events-none absolute -bottom-3 right-0 z-10 w-[25%] max-w-[180px] drop-shadow-xl sm:-bottom-5 sm:right-1 sm:w-[29%]"
            />
          </div>

          <div className="relative z-10 flex shrink-0 items-center gap-3 md:gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/70 bg-white/10 sm:h-12 sm:w-12">
              <ShieldCheck size={23} strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-base font-bold sm:text-lg lg:text-xl">
                Secure Fast Smart
              </h2>
              <p className="text-[10px] leading-snug text-white/90 sm:text-xs lg:text-sm">
                Sign in to manage products, inventory, orders,
                <br className="hidden sm:block" /> reports and POS system.
              </p>
            </div>
          </div>
        </section>

        <section className="relative z-20 -mt-5 flex min-h-[510px] flex-col justify-center rounded-t-[24px] bg-white px-6 py-6 sm:px-10 md:mt-0 md:min-h-0 md:rounded-none md:px-10 md:py-8 lg:px-14 lg:py-10">
          <div className="mx-auto w-full max-w-[440px]">
            <div className="mb-5 text-center sm:mb-7 md:mb-8">
              <img
                src="/Logo_POS.png"
                className="mx-auto mb-3 h-14 w-14 rounded-xl border border-gray-100 object-cover shadow-md sm:h-16 sm:w-16"
                alt="POS System logo"
              />
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Welcome Back!
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Sign in to your account to continue
              </p>
            </div>

            {apiError && (
              <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {apiError}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3.5 sm:mb-4">
                <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold text-slate-800 sm:text-sm">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:h-11"
                  />
                </div>
                {errors.email && <p role="alert" className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div className="mb-3.5 sm:mb-4">
                <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold text-slate-800 sm:text-sm">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:h-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {errors.password && <p role="alert" className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>

              <div className="mb-4 flex items-center justify-between gap-3 text-xs sm:mb-5 sm:text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-slate-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-violet-600" />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="font-semibold text-violet-700 hover:text-violet-900"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="h-11 w-full cursor-pointer rounded-lg bg-gradient-to-r from-violet-700 to-purple-600 px-4 font-semibold text-white shadow-sm transition hover:from-violet-800 hover:to-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              <div className="my-4 flex items-center gap-3 text-xs font-medium text-slate-600 sm:my-5 sm:text-sm">
                <span className="h-px flex-1 bg-slate-200" />
                or continue with
                <span className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                onClick={handlegooglelogin}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <img src={googleImage} className="h-5 w-5 object-contain" alt="" />
                Continue with Google
              </button>

              <p className="mt-5 text-center text-[11px] text-slate-600 sm:text-xs">
                Need an account? Contact your administrator.
              </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
