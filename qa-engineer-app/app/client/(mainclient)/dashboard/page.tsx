import { getAuthSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ClientDashboard() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-800">
      <div className="bg-gray-900 rounded-xl p-8 shadow-lg max-w-xl w-full text-center">
        <h2 className="text-3xl font-bold text-yellow-400 mb-4">
          Welcome to Your Dashboard!
        </h2>
        <p className="text-gray-200 mb-6">
          Your email has been verified. This is your new dashboard page.
        </p>
      </div>
    </div>
  );
}
