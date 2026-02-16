import LoginForm from "@/components/Auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="bg-white py-8 px-6 shadow rounded-lg sm:px-10">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
            <p className="mt-2 text-sm text-gray-600">
              Sign in to your DME Claim Writer account
            </p>
          </div>

          <LoginForm />

          <p className="mt-4 text-center text-xs text-gray-500">
            By signing in, you agree to our Terms of Service
          </p>
        </div>
      </div>
    </main>
  );
}
