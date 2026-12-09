import type { Metadata } from "next";
import Link from "next/link";
import { DeleteAccountForm } from "@/components/AccountForms";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Delete your account",
  description: "Permanently delete your ImpexSphere account and the personal details linked to it.",
};

export default async function DeleteAccountPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { done } = await searchParams;
  const user = done ? null : await getCurrentUser();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <span>Delete your account</span>
          </nav>
          <h1>{done ? "Your account has been deleted." : "Delete your account"}</h1>
          <p className="lead">
            {done
              ? "Your account and the personal details linked to it are gone, and you've been signed out everywhere. Thank you for trading with us."
              : "This applies to accounts made on the website and in the ImpexSphere app. In the app you can also do it under Account → Delete account."}
          </p>
        </div>
      </section>

      {!done && (
        <section className="section-sm">
          <div className="container dash-grid">
            <div className="card panel prose legal">
              <h2 style={{ marginTop: 0 }}>What happens</h2>
              <ul>
                <li>Your account, sign-in sessions and saved settings are deleted straight away. This can&apos;t be undone.</li>
                <li>
                  Your name, email, phone, IP address and device details are erased from your buying requests and enquiries, and
                  your open buying requests are closed.
                </li>
                <li>Messages you wrote stay in the conversation for the other party, no longer linked to you.</li>
                <li>
                  If you&apos;re the only account for a supplier company, the company and its listings come off the marketplace. Its
                  business records are kept for trade and tax purposes.
                </li>
              </ul>
              <p>
                More in our <Link className="link" href="/privacy">privacy policy</Link>.
              </p>
            </div>
            <div className="card panel">
              {user ? (
                <>
                  <h2>Delete {user.email}</h2>
                  {user.role === "admin" ? (
                    <p className="muted">Admin accounts can&apos;t be deleted here. Remove the email from ADMIN_EMAILS and ask another admin.</p>
                  ) : (
                    <DeleteAccountForm />
                  )}
                </>
              ) : (
                <>
                  <h2>Sign in first</h2>
                  <p className="muted">To make sure it&apos;s you, sign in to the account you want to delete.</p>
                  <Link href="/login?next=/delete-account" className="btn btn-gold">
                    Sign in to continue
                  </Link>
                  <p className="muted" style={{ marginTop: 16 }}>
                    Can&apos;t sign in? Send us a message through the <Link className="link" href="/contact">contact form</Link> from
                    the account&apos;s email address, and we&apos;ll delete it for you.
                  </p>
                </>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
