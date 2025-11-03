import { getUser } from "./userService";
import { buildN8nUrl } from "@/lib/env";

// Obter dados do usuário autenticado
export const fetchAuthenticatedUser = async () => {
  const user = await getUser();
  if (!user) {
    console.warn("⚠️ Não foi possível obter dados do usuário.");
    return null;
  }


  return user;
};


/**
 * Envia o FormData para o endpoint de form_data e retorna o JSON de resposta.
 *
 * @param reportData FormData contendo todos os campos do questionário
 */
export const generateReport = async (
  reportData: FormData
): Promise<{
  status: string;
  description?: string;
  data?: Record<string, any>;
}> => {
  const formEndpoint = buildN8nUrl("form_data");

  // 1) Adiciona dados do usuário ao FormData
  const user = await fetchAuthenticatedUser();
  if (!user) {
    throw new Error("❌ Não foi possível obter os dados do usuário.");
  }
  reportData.append("plan_id",  user.plan_id.toString());
  reportData.append("user_id",  user.user_id.toString());
  reportData.append("is_guest", user.is_guest ? "true" : "false");

  const resp = await fetch(formEndpoint, {
    method: "POST",
    body: reportData,
  });
  if (!resp.ok) {
    throw new Error(`Erro no form_data (status ${resp.status}): ${resp.statusText}`);
  }

  // 3) Lê o JSON de resposta (status + description)
  const result = (await resp.json()) as {
    status: string;
    description?: string;
    data?: Record<string, any>;
  };


  return result;
};
