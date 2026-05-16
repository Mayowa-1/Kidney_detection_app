import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "../api/client";
import { SubmitButton } from "../components/common/SubmitButton";
import { TextInput } from "../components/common/TextInput";
import { useAuth } from "../hooks/useAuth";
import { loginSchema, type LoginFormValues } from "../schemas/authSchema";

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ??
    "/dashboard";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(values: LoginFormValues) {
    setFormError("");
    try {
      await login(values);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel sm:p-8">
      <div className="mb-7">
        <p className="text-sm font-medium text-clinic-700">Welcome back</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-normal text-ink">
          Sign in to continue
        </h2>
      </div>

      {formError ? (
        <div className="mb-5 rounded-md border border-coral-500/30 bg-coral-500/10 px-4 py-3 text-sm text-coral-600">
          {formError}
        </div>
      ) : null}

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <TextInput
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextInput
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register("password")}
        />

        <SubmitButton isLoading={isSubmitting} loadingLabel="Signing in">
          Sign in
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to KidneyCare?{" "}
        <Link to="/register" className="font-semibold text-clinic-700 hover:text-clinic-600">
          Create an account
        </Link>
      </p>
    </div>
  );
}
