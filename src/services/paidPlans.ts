import { User } from "@/types/User"; // Importa a interface User

export const identifyUser = (): Pick<User, "is_guest" | "plan_id" | "user_id"> | null => {
  try {
    const userData = localStorage.getItem("currentUser"); // Busca o currentUser no localStorage
    if (!userData) {
      console.warn("Nenhum usuário encontrado no localStorage.");
      return null;
    }

    const user: User = JSON.parse(userData); // Converte os dados para o tipo User
    const { is_guest, plan_id, user_id } = user; // Extrai apenas os campos necessários
    return { is_guest, plan_id, user_id };
  } catch (error) {
    console.error("Erro ao identificar o usuário:", error);
    return null;
  }
};

// Função para aplicar restrições de acordo com o usuário e plano
export const applyPlanRestrictions = (
  user: Pick<User, "is_guest" | "plan_id" | "user_id">,
  planId: string
): { disabled: boolean; redirect: boolean } => {
  try {
    // Caso 1: Usuário é guest
    if (user.is_guest) {
      console.warn("Usuário guest...");
      return { disabled: false, redirect: true }; // Redireciona para outra página
    }

    // Caso 2: Identificar o plano do usuário
    if (user.plan_id === planId) {
      return { disabled: true, redirect: false }; // Bloqueia o botão
    }

    return { disabled: false, redirect: false }; // Nenhuma restrição
  } catch (error) {
    console.error("Erro ao aplicar restrições de plano:", error);
    return { disabled: false, redirect: false };
  }
};