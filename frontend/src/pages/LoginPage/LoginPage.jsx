import React from "react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import useToast from "../../hooks/useToast.js";
import "./LoginPage.css";
export default function LoginPage() {
  const location = useLocation(),
    params = new URLSearchParams(location.search),
    [registerMode, setRegisterMode] = useState(
      params.get("mode") === "register",
    ),
    { login, register, user, loading } = useAuth(),
    toast = useToast(),
    navigate = useNavigate();
  if (loading) return <div className="loading-page">Cargando…</div>;
  if (user) return <Navigate to="/app" replace />;
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget),
      password = form.get("password");
    try {
      if (registerMode) {
        if (password !== form.get("confirm")) {
          toast("Las contraseñas no coinciden.");
          return;
        }
        await register(form.get("username"), form.get("email"), password);
      } else await login(form.get("identity"), password);
      navigate(location.state?.from?.pathname || "/app", { replace: true });
    } catch (error) {
      toast(error.message);
    }
  }
  return (
    <main className="login-page panel">
      <Link className="login-back" to="/">
        ← Inicio
      </Link>
      <p className="eyebrow">DESAFÍO MENTAL</p>
      <h1>{registerMode ? "Crear cuenta" : "Iniciar sesión"}</h1>
      <form className="form" onSubmit={submit}>
        {registerMode ? (
          <>
            <label>
              Nombre de usuario
              <input
                name="username"
                minLength="4"
                maxLength="16"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Correo electrónico
              <input name="email" type="email" autoComplete="email" required />
            </label>
          </>
        ) : (
          <label>
            Usuario o correo
            <input name="identity" autoComplete="username" required />
          </label>
        )}
        <label>
          Contraseña
          <input
            name="password"
            type="password"
            minLength={registerMode ? 8 : undefined}
            autoComplete={registerMode ? "new-password" : "current-password"}
            required
          />
        </label>
        {registerMode && (
          <label>
            Confirmar contraseña
            <input
              name="confirm"
              type="password"
              minLength="8"
              autoComplete="new-password"
              required
            />
          </label>
        )}
        <button>{registerMode ? "Registrarse" : "Ingresar"}</button>
      </form>
      <p className="login-switch">
        {registerMode ? "¿Ya tenés cuenta?" : "¿Todavía no tenés cuenta?"}{" "}
        <button
          className="button-link"
          type="button"
          onClick={() => setRegisterMode(!registerMode)}
        >
          {registerMode ? "Iniciá sesión" : "Registrate"}
        </button>
      </p>
    </main>
  );
}
