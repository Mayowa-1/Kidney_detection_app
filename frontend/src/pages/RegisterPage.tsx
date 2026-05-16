import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { getApiErrorMessage } from "../api/client";
import { SubmitButton } from "../components/common/SubmitButton";
import { TextInput } from "../components/common/TextInput";
import { useAuth } from "../hooks/useAuth";
import { registerSchema, type RegisterFormValues } from "../schemas/authSchema";

export function RegisterPage() {
  const { isAuthenticated, register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function onSubmit(values: RegisterFormValues) {
    setFormError("");
    try {
      await createAccount(values);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setFormError(getApiErrorMessage(error));
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-panel sm:p-8">
      <div className="mb-7">
        <p className="text-sm font-medium text-clinic-700">Create account</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-normal text-ink">
          Start your evaluation workspace
        </h2>
      </div>

      {formError ? (
        <div className="mb-5 rounded-md border border-coral-500/30 bg-coral-500/10 px-4 py-3 text-sm text-coral-600">
          {formError}
        </div>
      ) : null}

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <TextInput
          id="full_name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          error={errors.full_name?.message}
          {...register("full_name")}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register("password")}
        />
        <TextInput
          id="confirm_password"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.confirm_password?.message}
          {...register("confirm_password")}
        />

        <SubmitButton isLoading={isSubmitting} loadingLabel="Creating account">
          Create account
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-clinic-700 hover:text-clinic-600">
          Sign in
        </Link>
      </p>
    </div>
  );
}
