"use client";
import React, {
  createContext,
  useContext,
  ReactNode,
  Dispatch,
  useEffect,
} from "react";
import { useDispatch } from "react-redux";
import { apiFetch } from "./fetch";
import { setUser } from "@/redux/userSlice";
import Cookies from "js-cookie";

// Define the shape of the context
interface LayoutContextType {}

// Create the context with default values
const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

// Provider component
export const LayoutContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const dispatch: Dispatch<any> = useDispatch();
  const authToken = Cookies.get("authToken");

  const getLoggedInUserData = async () => {
    try {
      const loginUserData = await apiFetch("/admin/auth/who-am-i");
      if (loginUserData) {
        dispatch(setUser(loginUserData));
      }
    } catch (error) {
      console.log(error, "error");
    }
  };

  useEffect(() => {
    if (authToken) {
      getLoggedInUserData();
    }
  }, [authToken]);

  return <LayoutContext.Provider value={{}}>{children}</LayoutContext.Provider>;
};

// Custom hook for consuming the context
export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error("useLayout must be used within a LayoutProvider");
  }
  return context;
};
