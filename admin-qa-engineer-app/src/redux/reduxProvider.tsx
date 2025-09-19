"use client";
import React from "react";
import { Provider } from "react-redux";
import { ReactNode } from "react";
import { store } from "./store";

type ReduxProviderProps = {
  children?: ReactNode;
};

const ReduxProvider = ({ children }: ReduxProviderProps) => (
  <Provider store={store}>{children}</Provider>
);

export default ReduxProvider;
