"use client";

import { useEffect, useState } from "react";
import Button from "@/components/Button";
import FormInput from "@/components/FormInput";
import ProtectedPage from "@/components/ProtectedPage";
import Table from "@/components/Table";
import { apiRequest } from "@/lib/api";
import { hasProfile } from "@/lib/auth";

const emptyForm = { numero: "" };

export default function LocaisPage() {
  return (
    <ProtectedPage>
      {(session) => <LocaisContent session={session} />}
    </ProtectedPage>
  );
}

function LocaisContent({ session }) {
  const [locais, setLocais] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingLocal, setEditingLocal] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const canManage = hasProfile(session.user, ["ADMIN", "COORDENADOR"]);

  useEffect(() => {
    loadLocais();
  }, []);

  async function loadLocais() {
    setIsLoading(true);
    try {
      setLocais(await apiRequest("/locais"));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setErrors({});
  }

  function openCreateForm() {
    setEditingLocal(null);
    setForm(emptyForm);
    setErrors({});
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(local) {
    setEditingLocal(local);
    setForm({ numero: local.numero || "" });
    setErrors({});
    setMessage("");
    setShowForm(true);
  }

  function validate() {
    if (!form.numero.trim()) {
      setErrors({ numero: "Informe o nome do local." });
      return false;
    }

    setErrors({});
    return true;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const payload = { numero: form.numero.trim() };

    try {
      if (editingLocal) {
        await apiRequest(`/locais/${editingLocal.id}`, { method: "PUT", body: payload });
        setMessage("Local atualizado com sucesso.");
      } else {
        await apiRequest("/locais", { method: "POST", body: payload });
        setMessage("Local cadastrado com sucesso.");
      }

      setShowForm(false);
      setEditingLocal(null);
      setForm(emptyForm);
      await loadLocais();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function deleteLocal(local) {
    if (!window.confirm(`Excluir o local ${local.numero}?`)) {
      return;
    }

    try {
      await apiRequest(`/locais/${local.id}`, { method: "DELETE" });
      setMessage("Local excluido com sucesso.");
      await loadLocais();
    } catch (error) {
      setMessage(error.message);
    }
  }

  const columns = [
    { key: "numero", label: "Nome do local" },
    {
      key: "actions",
      label: "Acoes",
      render: (local) =>
        canManage ? (
          <div className="table-actions">
            <Button variant="secondary" onClick={() => openEditForm(local)}>
              Editar
            </Button>
            <Button variant="danger" onClick={() => deleteLocal(local)}>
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
          <h1>Locais de apresentacao</h1>
          <p>Cadastre os locais onde os projetos poderao ser apresentados.</p>
        </div>
        {canManage && <Button onClick={openCreateForm}>Novo Local</Button>}
      </div>

      {message && <div className="alert">{message}</div>}

      {showForm && canManage && (
        <form className="form-card" onSubmit={handleSubmit}>
          <h2>{editingLocal ? "Editar local" : "Novo local"}</h2>
          <FormInput
            label="Nome do local"
            name="numero"
            value={form.numero}
            onChange={handleChange}
            error={errors.numero}
            required
          />
          <div className="form-actions">
            <Button type="submit">{editingLocal ? "Salvar" : "Cadastrar"}</Button>
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancelar
            </Button>
          </div>
        </form>
      )}

      {isLoading ? <p>Carregando locais...</p> : <Table columns={columns} data={locais} />}
    </section>
  );
}
