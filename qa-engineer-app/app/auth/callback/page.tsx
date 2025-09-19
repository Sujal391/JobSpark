"use client";
import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { fetchApi } from "@/lib/fetchApi";
import UniversalLoader from "@/app/components/JobWizard/components/UniversalLoader";
import Cookies from "js-cookie";

const Page = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const code = searchParams.get("code");
  const handleGetCallback = async () => {
    setIsLoading(true);
    try {
      const res = await fetchApi("/auth/google/callback", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      if (res) {
        Cookies.set("token", res?.token);
        toast.success("Login Successfull", { position: "top-right" });
        router.push("/client/dashboard");
      }
    } catch (error: unknown) {
      const message =
        error && typeof error === "object" && "message" in error
          ? (error as { message?: string }).message
          : "Something went wrong";
      toast.error(message || "Something went wrong", {
        duration: 2000,
        position: "top-right",
        onAutoClose: () => {
          router.push("/client/client-register");
        },
      });
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    if (code) {
      handleGetCallback();
    } else {
      router.push("/client/client-register");
    }
  }, []);
  return (
    <>
      {isLoading && (
        <div className="flex justify-center items-center h-screen bg-gray-800">
          <UniversalLoader text="Loading Dashboard..." />
        </div>
      )}
    </>
  );
};

export default Page;
