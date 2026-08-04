import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { SITE } from "@/lib/site";
import LoginForm from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-md">
        {/* TODO: swap the wordmark for your logo images (see README §Branding) */}
        <div className="flex justify-center">
          <span className="font-heading text-2xl font-extrabold uppercase tracking-tight text-white">
            {SITE.companyName}
          </span>
        </div>
        <div className="mt-8 rounded-2xl border border-white/10 bg-panel p-8 shadow-2xl shadow-black/30">
          <h1 className="text-center text-xl font-extrabold uppercase tracking-tight">
            Private Proposal
          </h1>
          <p className="mt-2 text-center text-sm text-white/60">
            {SITE.projectTitle} · {SITE.propertyAddress}
          </p>
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-white/40">
          Need access? Contact {SITE.ownerName} —{" "}
          <a href={`mailto:${SITE.email}`} className="text-bared">
            {SITE.email}
          </a>
        </p>
      </div>
    </main>
  );
}
