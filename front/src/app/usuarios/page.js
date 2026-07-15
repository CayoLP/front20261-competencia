"use client";

import { useEffect, useState } from "react";
import Button from "@/components/Button";
import FormInput from "@/components/FormInput";
import ProtectedPage from "@/components/ProtectedPage";
import Table from "@/components/Table";
import { apiRequest } from "@/lib/api";
import { hasProfile } from "@/lib/auth";

const emptyForm = {
  username: "",
  email: "",
  password: "",
  profile: "ALUNO",
};

const profiles = ["ADMIN", "COORDENADOR", "PROFESSOR", "ALUNO", "AVALIADOR_EXTERNO"];
const allowedProfiles = ["ADMIN", "PROFESSOR"];

export default function UsuariosPage() {
  return (
    <ProtectedPage allowedProfiles={allowedProfiles}>
      {(session) => <UsuariosContent session={session} />}
    </ProtectedPage>
  );
}

function UsuariosContent({ session }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingUser, setEditingUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const canManage = hasProfile(session.user, ["ADMIN"]);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    setIsLoading(true);
    try {
      setUsers(await apiRequest("/users"));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
  }

  function openCreateForm() {
    setEditingUser(null);
    setForm(emptyForm);
    setErrors({});
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(user) {
    setEditingUser(user);
    setForm({
      username: user.username || "",
      email: user.email || "",
      password: "",
      profile: user.profile || "ALUNO",
    });
    setErrors({});
    setMessage("");
    setShowForm(true);
  }

  function validate() {
    const nextErrors = {};

    if (!form.username.trim()) {
      nextErrors.username = "Informe o nome.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Informe o email.";
    }

    if (!editingUser && !form.password.trim()) {
      nextErrors.password = "Informe a senha.";
    }

    if (form.password && form.password.length < 6) {
      nextErrors.password = "A senha deve ter pelo menos 6 caracteres.";
    }

    if (!form.profile) {
      nextErrors.profile = "Selecione o tipo de usuario.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const payload = {
      username: form.username.trim(),
      email: form.email.trim(),
      profile: form.profile,
    };

    if (form.password.trim()) {
      payload.password = form.password;
    }

    try {
      if (editingUser) {
        await apiRequest(`/users/${editingUser.id}`, { method: "PUT", body: payload });
        setMessage("Usuario atualizado com sucesso.");
      } else {
        await apiRequest("/users", { method: "POST", body: payload });
        setMessage("Usuario cadastrado com sucesso.");
      }

      setShowForm(false);
      setEditingUser(null);
      setForm(emptyForm);
      await loadUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteUser(user) {
    if (!window.confirm(`Excluir o usuario ${user.username}?`)) {
      return;
    }

    try {
      await apiRequest(`/users/${user.id}`, { method: "DELETE" });
      setMessage("Usuario excluido com sucesso.");
      await loadUsers();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const columns = [
    { key: "username", label: "Nome" },
    { key: "email", label: "Email" },
    { key: "profile", label: "Tipo de usuario" },
    {
      key: "actions",
      label: "Acoes",
      render: (user) =>
        canManage ? (
          <div className="table-actions">
            <Button variant="secondary" onClick={() => openEditForm(user)}>
              Editar
            </Button>
            <Button variant="danger" onClick={() => deleteUser(user)}>
              Excluir
            </Button>
          </div>
        ) : (
          <span className="muted">Sem acoes</span>
        ),
    },
  ];

  return (
    <section className="content-section">
      <div className="page-title">
        <div>
          <h1>Usuarios</h1>
          <p>Gerencie os usuarios cadastrados no sistema.</p>
        </div>
        {canManage && <Button onClick={openCreateForm}>Novo Usuario</Button>}
      </div>

      {message && <div className="alert">{message}</div>}

      {showForm && canManage && (
        <form className="form-card" onSubmit={handleSubmit}>
          <h2>{editingUser ? "Editar usuario" : "Novo usuario"}</h2>
          <div className="form-grid">
            <FormInput
              label="Nome"
              name="username"
              value={form.username}
              onChange={handleChange}
              error={errors.username}
              required
            />
            <FormInput
              label="Email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              required
            />
            <FormInput
              label={editingUser ? "Senha nova" : "Senha"}
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              required={!editingUser}
            />
            <FormInput
              label="Tipo de usuario"
              name="profile"
              value={form.profile}
              onChange={handleChange}
              error={errors.profile}
              required
            >
              {profiles.map((profile) => (
                <option key={profile} value={profile}>
                  {profile}
                </option>
              ))}
            </FormInput>
          </div>
          <div className="form-actions">
            <Button type="submit">{editingUser ? "Salvar" : "Cadastrar"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {isLoading ? <p>Carregando usuarios...</p> : <Table columns={columns} data={users} />}
    </section>
  );
}
