import { FirebaseError } from "firebase/app";

const messages: Record<string, string> = {
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente de novo.",
  "auth/popup-closed-by-user": "O login com Google foi cancelado.",
  "auth/popup-blocked": "O navegador bloqueou a janela do Google. Libere os pop-ups.",
  "auth/unauthorized-domain": "Este domínio não está autorizado no Firebase.",
  "auth/network-request-failed": "Falha de conexão. Verifique sua internet.",
};

export function getAuthErrorMessage(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : "";
  return messages[code] ?? "Não foi possível entrar. Tente novamente.";
}