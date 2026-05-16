import { Activity, ShieldCheck } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <main className="min-h-screen bg-[#f6f8f7] text-ink">
      <div className="grid min-h-screen lg:grid-cols-[0.92fr_1.08fr]">
        <section className="hidden bg-ink text-white lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-10">
          <Link to="/login" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-clinic-500">
              <Activity className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-xl font-semibold">KidneyCare</span>
          </Link>

          <div className="max-w-xl">
            <div className="mb-8 inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/10 px-3 py-2 text-sm text-white/85">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Secure risk evaluation workspace
            </div>
            <h1 className="text-5xl font-semibold leading-tight">
              Kidney risk evaluation built around clear clinical inputs.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/72">
              Capture symptoms and laboratory results, generate a risk estimate, and
              keep each report available in patient history.
            </p>
          </div>

          <p className="max-w-md text-sm leading-6 text-white/55">
            Screening support only. Results are not medical diagnosis and should be
            reviewed with a qualified healthcare professional.
          </p>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-clinic-600 text-white">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-semibold">KidneyCare</span>
            </div>
            <Outlet />
          </div>
        </section>
      </div>
    </main>
  );
}
