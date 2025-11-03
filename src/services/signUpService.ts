import { api } from './apiService';
import { SignUpData } from "@/types/SignUpData.ts";

export type SignUpResponse = {
  status: "success" | "Failed, same email" | "error";
  message?: string;
  data?: any;
};

export const signUp = async (signUpData: SignUpData): Promise<SignUpResponse> => {
  try {
    const response = await api.post<SignUpResponse>('/response_sigin', signUpData);

    if (!response.data) {
      throw new Error('Signup failed: No data received');
    }

    return response.data;
  } catch (error) {
    console.error("Request error:", error);

    // Handle API errors and return a consistent error response
    if (error instanceof Error) {
      return {
        status: "error",
        message: error.message,
      };
    }

    return {
      status: "error",
      message: "An unknown error occurred during signup",
    };
  }
};