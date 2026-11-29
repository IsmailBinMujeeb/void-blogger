import { Suspense } from "react";
import { requireAuth } from "@/lib/isAuthenticated";
import { AuthProvider } from "@/context/authContext";
import { OrbitingSpheres } from "@/components/loader";

async function ProtectedContent({ children }: { children: React.ReactNode }) {
  const session = await requireAuth();

  return (
    <AuthProvider
      value={{
        user: session.user,
        session: session.session,
      }}
    >
      {children}
    </AuthProvider>
  );
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen flex justify-center align-middle">
          <OrbitingSpheres size="lg" className="m-auto" />
        </div>
      }
    >
      <ProtectedContent>{children}</ProtectedContent>
    </Suspense>
  );
}
