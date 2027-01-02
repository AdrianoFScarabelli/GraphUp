import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { Field } from "../components/ui/Field";
import { useAuth } from "../hooks/useAuth";
import { loginSchema, type LoginFormValues } from "../schemas/authSchema";
import { getAuthErrorMessage } from "../utils/authErrors";

export function LoginPage() {
  const { isAuthenticated, signInWithEmail, signInWithGoogle, enterDemo } = useAuth();
  const [authError, setAuthError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (isAuthenticated) return <Navigate to="/app" replace />;

  async function run(action: () => Promise<void>) {
    setAuthError(undefined);
    setIsSubmitting(true);
    try {
      await action();
    } catch (error) {
      setAuthError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <main className="auth-main">
        <img src={logo} alt="GraphUp" className="auth-logo" />
        <h1 className="auth-title">Bem-vindo</h1>

        <form
          className="form auth-block"
          onSubmit={handleSubmit(({ email, password }) =>
            run(() => signInWithEmail(email, password)),
          )}
          noValidate
        >
          <Field label="E-mail" htmlFor="login-email" error={errors.email?.message}>
            <input
              id="login-email"
              type="email"
              className="input"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
          </Field>

          <Field label="Senha" htmlFor="login-password" error={errors.password?.message}>
            <input
              id="login-password"
              type="password"
              className="input"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
          </Field>

          {authError && (
            <p role="alert" className="error-message">
              {authError}
            </p>
          )}

          <button type="submit" className="button-primary" disabled={isSubmitting}>
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="auth-block auth-divider">ou</div>

        <div className="auth-block auth-alternatives">
          <button
            type="button"
            className="button-ghost"
            onClick={() => run(signInWithGoogle)}
            disabled={isSubmitting}
          >
            Continuar com Google
          </button>
          <button
            type="button"
            className="button-ghost"
            onClick={enterDemo}
            disabled={isSubmitting}
          >
            Utilizar conta demo
          </button>
        </div>

        <p className="auth-signup">
          Primeira vez utilizando o GraphUp? <Link to="/cadastro">Crie uma conta</Link>
        </p>
      </main>

      <footer className="auth-footer">
        <span>© {new Date().getFullYear()} GraphUp</span>
        <span>Desenvolvido por Adriano Fernandes Scarabelli</span>
        <a href="https://github.com/AdrianoFScarabelli?tab=overview&from=2027-01-01&to=2027-01-01" target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href="https://linkedin.com/in/adriano-fernandes-scarabelli-728a31184" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </footer>
    </div>
  );
}