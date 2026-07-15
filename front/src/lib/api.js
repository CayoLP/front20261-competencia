"use client";

import { clearSession, getSession } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export async function apiRequest(path, options = {}) {
  const { body, auth = true, ...requestOptions } = options;
  const session = getSession();

  const headers = {
    "Content-Type": "application/json",
    ...requestOptions.headers,
  };

  if (auth && session?.accessToken) {
    headers.Authorization = `${session.tokenType || "Bearer"} ${session.accessToken}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.success === false) {
    if (response.status === 401) {
      clearSession();
    }

    throw new Error(payload?.message || "Não foi possível concluir a operação.");
  }

  return payload?.data;
}
