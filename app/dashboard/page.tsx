"use client";

import { useAuth } from "@/context/AuthContext";
import Button from "@/components/Common/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-r-transparent" />
      </main>
    );
  }

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">DME Claim Writer</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">
              Welcome, <strong>{user?.fullName}</strong>
            </span>
            <Button variant="ghost" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Dashboard</h2>
          <p className="text-gray-600 mb-6">
            Welcome to DME Claim Writer. This is your dashboard where you can manage your claims, documents, and medical necessity narratives.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Claims
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Create and manage your DME claims
              </p>
              <Link href="/dashboard/claims">
                <Button className="w-full">View Claims</Button>
              </Link>
            </div>

            <div className="bg-green-50 rounded-lg p-6 border border-green-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Patient Records
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Create and manage patient identity records
              </p>
              <Link href="/dashboard/patients">
                <Button className="w-full">View Patient Records</Button>
              </Link>
            </div>

            <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Narratives
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                Generate AI-powered medical necessity narratives
              </p>
              <Button className="w-full" disabled>
                Coming Soon
              </Button>
            </div>
          </div>

          <div className="mt-12 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Account Information
            </h3>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-gray-600">Email:</dt>
                <dd className="font-medium">{user?.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Full Name:</dt>
                <dd className="font-medium">{user?.fullName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Provider Name:</dt>
                <dd className="font-medium">{user?.providerName}</dd>
              </div>
              {user?.npi && (
                <div className="flex justify-between">
                  <dt className="text-gray-600">NPI:</dt>
                  <dd className="font-medium">{user.npi}</dd>
                </div>
              )}
              {user?.phone && (
                <div className="flex justify-between">
                  <dt className="text-gray-600">Phone:</dt>
                  <dd className="font-medium">{user.phone}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-gray-600">Member Since:</dt>
                <dd className="font-medium">
                  {new Date(user?.createdAt || "").toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </main>
  );
}
