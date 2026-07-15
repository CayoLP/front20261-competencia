"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import FormInput from "@/components/FormInput";
import { apiRequest } from "@/lib/api";
import { getSession, setSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [user, setUser] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (getSession()?.accessToken) {
      router.replace("/locais");
    }
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;
    setUser((currentUser) => ({ ...currentUser, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
  }

  function validate() {
    const nextErrors = {};

    if (!user.email.trim()) {
      nextErrors.email = "Informe o email.";
    }

    if (!user.password.trim()) {
      nextErrors.password = "Informe a senha.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function authenticate(event) {
    event.preventDefault();
    setMessage("");

    if (!validate()) {
      return;
    }

    setIsLoading(true);

    try {
      const session = await apiRequest("/auth/login", {
        method: "POST",
        auth: false,
        body: {
          email: user.email,
          password: user.password,
        },
      });

      setSession(session);
      router.replace("/locais");
    } catch (error) {
      setMessage(error.message || "Email ou senha invalidos.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={authenticate}>
        <div>
          <span className="eyebrow">PIE Manager</span>
          <h1>Entrar</h1>
          <p>Acesse sua conta para gerenciar os cadastros.</p>
        </div>

        {message && <div className="alert error">{message}</div>}

        <FormInput
          label="Email"
          type="email"
          name="email"
          value={user.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <FormInput
          label="Senha"
          type="password"
          name="password"
          value={user.password}
          onChange={handleChange}
          error={errors.password}
          required
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </main>
  );
}
