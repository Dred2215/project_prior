import { api } from './apiService';
import { removeUser, saveUserId as saveUserId } from './userService';

export const login = async (email: string, password: string): Promise<any> => {
  try {

    const response = await api.post('/response_login', { email, password });


    if (!response.data) {
      return { status: "error", message: "No data received" };
    }

    // Exibindo todas as informações retornadas no console
    const {
      status,
      message,
      subscription_id,
      user_id,
      plan_id,
      start_date,
      end_date,
      next_billing_date,
      created_at,
      updated_at,
    } = response.data;

    // console.log("Dados recebidos do webhook:");
    // console.log(`Status: ${status}`);
    // console.log(`Message: ${message}`);
    // console.log(`Subscription ID: ${subscription_id}`);
    // console.log(`User ID: ${user_id}`);
    // console.log(`Plan ID: ${plan_id}`);
    // console.log(`Start Date: ${start_date}`);
    // console.log(`End Date: ${end_date}`);
    // console.log(`Next Billing Date: ${next_billing_date}`);
    // console.log(`Created At: ${created_at}`);
    // console.log(`Updated At: ${updated_at}`);

    if (status === "ATIVO" && user_id) {
      saveUserId(user_id);
    }

    // Sempre retorna o response.data, independente do status
    return response.data;
  } catch (error: any) {
    // Se o backend retornar erro, tente pegar a mensagem dele
    const backendMessage = error?.response?.data?.message || "Erro na requisição";
    return { status: "error", message: backendMessage };
  }
};

export const logout = async (): Promise<void> => {
  try {
    removeUser(); // Clear user data from local storage or state management
  } catch (error) {
    console.warn('Logout warning:', error);
  }
};