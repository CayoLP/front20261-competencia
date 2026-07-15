"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppMenu from "@/components/AppMenu";
import { getSession, hasProfile } from "@/lib/auth";

export default function ProtectedPage({ children, allowedProfiles }) {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const currentSession = getSession();

    if (!currentSession?.accessToken || !currentSession?.user) {
      router.replace("/login");
      return;
    }

    if (allowedProfiles && !hasProfile(currentSession.user, allowedProfiles)) {
      router.replace("/locais");
      return;
    }

    setSession(currentSession);
    setIsReady(true);
  }, [allowedProfiles, router]);

  if (!isReady) {
    return <main className="page-shell">Carregando...</main>;
  }

  return (
    <>
      <AppMenu user={session.user} />
      <main className="page-shell">{children(session)}</main>
    </>
  );
}
