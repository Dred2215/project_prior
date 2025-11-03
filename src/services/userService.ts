import { User } from "@/types/User";
import { api } from "./apiService";
import { useEffect, useState } from "react";

const USER_KEY = "currentUser";

// Save user to localStorage
export const saveUserId = (userId: string): void => {
  try {
    if (!userId) {
      throw new Error("Invalid userId");
    }

    // Remove any existing user before saving the new one
    localStorage.removeItem(USER_KEY);

    localStorage.setItem(USER_KEY, JSON.stringify({ user_id: userId }));
  } catch (error) {
    console.error("Failed to save user to localStorage:", error);
    // You might want to handle this error differently based on your needs
  }
};

// Retrieve user from localStorage
export const getUser = async (): Promise<User | null> => {
  try {
    const userData = localStorage.getItem(USER_KEY);
    if (!userData) {
      return Promise.resolve(saveGuestUser());
    }

    const parsedData = JSON.parse(userData);

    // Check if the user is a guest
    if (parsedData.is_guest) {
      return Promise.resolve({
        user_id: parsedData.user_id,
        is_guest: true,
        plan_id: parsedData.plan_id,
      });
    }

    // If not a guest, fetch user data from the API
    try {
      const response = await api.post<User>(`/user_auth`, {
        user_id: parsedData.user_id,
      });
      if (!response.data) {
        throw new Error("User data not found");
      }
      return { ...response.data, is_guest: false }; // Ensure is_guest is set to false for logged-in users
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      return null;
    }
  } catch (error) {
    console.error("Failed to get user from localStorage:", error);
    return null;
  }
};

// Remove user from localStorage (for logout)
export const removeUser = (): void => {
  try {
    localStorage.removeItem(USER_KEY);
  } catch (error) {
    console.error("Failed to remove user from localStorage:", error);
  }
};

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    getUser().then((fetchedUser) => {
      setUser(fetchedUser);
    });
  }, []);

  return { user, setUser };
};

const saveGuestUser = () => {
  const guestUser = {
    user_id: "guest",
    plan_id: "guest",
    is_guest: true,
  };

  localStorage.setItem(USER_KEY, JSON.stringify(guestUser));
  return guestUser;
};
