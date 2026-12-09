import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What ImpexSphere collects, why, who sees it, and how to delete your account.",
};

const UPDATED = "10 December 2026";

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <span>Privacy policy</span>
          </nav>
          <h1>Privacy policy</h1>
          <p className="lead">Last updated {UPDATED}. This policy covers the ImpexSphere website and the ImpexSphere apps for iOS and Android.</p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container prose legal">
          <h2>Who we are</h2>
          <p>
            ImpexSphere is run by{" "}
            <a className="link" href={site.companyUrl} target="_blank" rel="noopener noreferrer">
              {site.company}
            </a>{" "}
            (&ldquo;we&rdquo;), India. We decide how the information described here is used. Questions, requests and complaints go
            to us through the <Link className="link" href="/contact">contact form</Link>.
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>
              <b>Your account:</b> name, email address, optional phone or WhatsApp number, and your password (stored only as a
              salted hash; we can&apos;t read it).
            </li>
            <li>
              <b>Supplier companies:</b> company name, city, state, description, capabilities, certifications and trade email,
              plus the listings you publish (commodity, price, stock, specifications).
            </li>
            <li>
              <b>What you send us:</b> buying requests, quote and sample requests, offers, contact messages and conversations
              with our trade desk, including the contact details you enter in them. You can send some of these without an
              account.
            </li>
            <li>
              <b>Technical details:</b> your IP address and browser or device type, saved with sign-in sessions and with the
              requests and messages above, and sign-in attempts (email and IP address), to keep accounts secure and stop
              spam.
            </li>
            <li>
              <b>Listing views:</b> daily view counts per listing, shown to the supplier. These are totals, not linked to you.
            </li>
          </ul>
          <p>
            We don&apos;t use advertising, tracking or third-party analytics, and we don&apos;t collect your location,
            contacts, photos or other data from your device.
          </p>

          <h2>On your device</h2>
          <p>
            The website sets one cookie, which keeps you signed in. It stores your shortlist and recently viewed listings in
            your browser. The app keeps its sign-in token in the device&apos;s secure storage, and your shortlist and recently
            viewed listings on the device. Signing out removes the sign-in; uninstalling the app removes the rest.
          </p>

          <h2>Why we use it</h2>
          <ul>
            <li>To run your account and sign you in.</li>
            <li>To handle trade: match buying requests with suppliers, pass on quotations, arrange samples, inspections, paperwork and shipping.</li>
            <li>To check suppliers before and while they list (documents and facilities).</li>
            <li>To send emails you need: confirming your address, resetting your password, and replies to your requests.</li>
            <li>To keep the service secure and prevent fraud and spam.</li>
            <li>To keep the records Indian trade and tax law requires.</li>
          </ul>

          <h2>Who sees it</h2>
          <ul>
            <li>
              <b>Our trade desk</b> sees what you send us. Requests and enquiries come to us first, not to the other party.
            </li>
            <li>
              <b>Everyone:</b> approved supplier profiles and their listings are public. Buying requests are published after
              our review, without the buyer&apos;s name, company or contact details.
            </li>
            <li>
              <b>The other side of a trade:</b> we share what is needed to complete it, for example the requirements of a
              request with suppliers, or a supplier&apos;s quotation with the buyer.
            </li>
            <li>
              <b>Service providers</b> that host the website, app back end and database (including Amazon Web Services) and
              send our email (Resend). They process data only on our instructions.
            </li>
            <li>Authorities, when the law requires it.</li>
          </ul>
          <p>We don&apos;t sell your information. Our providers may store data outside India.</p>

          <h2>How long we keep it</h2>
          <p>
            We keep your account until you delete it. Sign-in sessions expire after 30 days. Records of requests, offers and
            trades are kept as long as trade and tax law requires, but your personal details are removed from them when you
            delete your account (see below).
          </p>

          <h2>Deleting your account</h2>
          <p>
            You can delete your account at any time: in the app under <b>Account → Delete account</b>, or on the website at{" "}
            <Link className="link" href="/delete-account">impexsphere.com/delete-account</Link>. When you do:
          </p>
          <ul>
            <li>your account, sign-in sessions and saved settings are deleted straight away;</li>
            <li>
              your name, email, phone, IP address and device details are erased from your buying requests and enquiries
              (including ones sent with the same email while signed out), and your open buying requests are closed;
            </li>
            <li>messages you wrote stay in the conversation for the other party, no longer linked to you;</li>
            <li>
              if you were the only account for a supplier company, the company and its listings are taken off the
              marketplace; its business records are kept for trade and tax purposes.
            </li>
          </ul>
          <p>
            Can&apos;t sign in? Use the <Link className="link" href="/contact">contact form</Link> with the email address of the
            account and we&apos;ll delete it for you.
          </p>

          <h2>Your rights</h2>
          <p>
            You can ask to see, correct or delete your information, or withdraw consent, under India&apos;s Digital Personal
            Data Protection Act, 2023 and other laws that apply to you. You can change your name, phone and password yourself
            on your account page. For anything else, use the <Link className="link" href="/contact">contact form</Link>. If
            you&apos;re not satisfied with our answer, you may complain to the Data Protection Board of India or your local
            authority.
          </p>

          <h2>Security</h2>
          <p>
            Connections are encrypted (HTTPS), passwords are hashed, and sign-in tokens are stored only as hashes. No system is
            perfectly secure; we&apos;ll tell you and the authorities if a breach affects your data, as the law requires.
          </p>

          <h2>Children</h2>
          <p>ImpexSphere is for businesses. It isn&apos;t meant for anyone under 18, and we don&apos;t knowingly collect their data.</p>

          <h2>Changes</h2>
          <p>We&apos;ll update this page when our practices change and change the date at the top. For significant changes we&apos;ll also tell account holders by email.</p>
        </div>
      </section>
    </>
  );
}
