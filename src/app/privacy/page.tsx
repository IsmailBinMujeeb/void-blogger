import Footer from "@/components/footer";
import { LegalDocument, type LegalSection } from "@/components/legal-document";
import { Navbar } from "@/components/library/navbar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Void",
  description:
    "Learn what information Void collects, how it is used, and the choices you have.",
};

const sections: LegalSection[] = [
  {
    title: "1. Information we collect",
    paragraphs: [
      "We collect the information you give us directly, the content you create, and a limited amount of technical information needed to run the service.",
    ],
    bullets: [
      "Account details: your name, email address, profile image, and authentication credentials.",
      "Content you create: articles, drafts, cover images, tags, bookmarks, and votes.",
      "Usage information: pages you visit, actions you take in the app, browser and device type, and IP address.",
      "Cookies and similar technologies: we use cookies to keep you signed in and to protect your session.",
    ],
  },
  {
    title: "2. How we use your information",
    bullets: [
      "To create and secure your account and keep you signed in.",
      "To store, publish, and display your posts and profile.",
      "To provide features such as feeds, bookmarks, search, and tags.",
      "To operate and improve the service, including diagnosing errors and preventing abuse.",
      "To communicate with you about your account or important changes to the service.",
      "To comply with legal obligations and enforce our Terms of Service.",
    ],
  },
  {
    title: "3. AI features",
    paragraphs: [
      "Void includes optional AI writing tools such as autocomplete, rewriting, and grammar correction. When you use these features, the text you submit — along with limited surrounding context — is sent to the model provider you select (for example, Google Gemini or Groq) so that it can generate a response.",
      "AI outputs can be inaccurate or unexpected. You are responsible for reviewing anything generated before you publish it. We do not use your content to train our own AI models.",
    ],
  },
  {
    title: "4. Service providers",
    paragraphs: [
      "We use trusted third parties to host and operate Void. These providers process data only on our behalf and as necessary to deliver the service.",
    ],
    bullets: [
      "Cloud infrastructure and database hosting for storing your account and content.",
      "Cloudinary for hosting profile and cover images you upload.",
      "AI model providers for the AI writing features you choose to use.",
    ],
  },
  {
    title: "5. Sharing your information",
    paragraphs: [
      "We do not sell your personal information. We share information only with the service providers described above, when required by law, or when necessary to protect the safety and rights of Void, our users, or the public.",
      "Content you publish, along with your name and profile image, is publicly visible by design. Drafts and account settings are not public.",
    ],
  },
  {
    title: "6. Data retention",
    paragraphs: [
      "We keep your account information and content for as long as your account exists. When you delete a post or your account, we remove it from the active service, though residual copies may remain in backups for a limited period.",
    ],
  },
  {
    title: "7. Security",
    paragraphs: [
      "We take reasonable technical and organisational measures to protect your information, including hashed credentials and encrypted connections. No service can guarantee absolute security, so please use a strong, unique password and keep your login details private.",
    ],
  },
  {
    title: "8. Your rights and choices",
    bullets: [
      "Access and update your name, email, and profile image from your account settings.",
      "Delete posts you no longer want to publish.",
      "Request a copy of your data or ask us to delete your account by contacting us.",
      "Control cookies through your browser settings, although disabling essential cookies may prevent you from staying signed in.",
    ],
  },
  {
    title: "9. Children",
    paragraphs: [
      "Void is not directed to children under 13. If you believe a child has provided us with personal information, contact us and we will remove it.",
    ],
  },
  {
    title: "10. International transfers",
    paragraphs: [
      "Our service providers may process data in countries other than yours. Where required, we rely on appropriate safeguards for these transfers.",
    ],
  },
  {
    title: "11. Changes to this policy",
    paragraphs: [
      "We may update this policy from time to time. When we make material changes, we will post the updated policy here and update the date at the top. Continued use of Void after a change means you accept the revised policy.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main>
        <LegalDocument
          eyebrow="Legal"
          title="Privacy Policy"
          updatedAt="December 8, 2026"
          intro="This policy explains what information Void collects, why we collect it, how it is stored, and the choices you have. We try to keep it clear — if anything is unclear, email us."
          sections={sections}
        />
      </main>
      <Footer />
    </>
  );
}
