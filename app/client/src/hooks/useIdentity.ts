import { useEffect, useState } from "react";
import { initialsFromName, readIdentity, type PilotIdentity } from "@/lib/identity";

export function useIdentity() {
  const [identity, setIdentity] = useState<PilotIdentity | null>(readIdentity);

  useEffect(() => {
    const sync = () => setIdentity(readIdentity());
    window.addEventListener("trilha-identity", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("trilha-identity", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return {
    identity,
    initials: identity ? initialsFromName(identity.name) : "?",
  };
}
