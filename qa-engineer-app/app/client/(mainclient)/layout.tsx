"use client";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { fetchApi } from "@/lib/fetchApi";
import { useEffect, useState } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(null);
  const handleGetUserData = async () => {
    try {
      const res = await fetchApi("/user-auth/who-am-i");
      if (res) {
        setUser(res?.user);
      }
    } catch (error) {
      console.log(error, "err");
    }
  };
  useEffect(() => {
    handleGetUserData();
  }, []);
  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <main className="w-full bg-gray-800">
        <SidebarTrigger className="text-white" />
        {children}
      </main>
    </SidebarProvider>
  );
}
