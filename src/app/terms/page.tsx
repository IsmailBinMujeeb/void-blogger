import Footer from "@/components/footer";
import { LegalDocument, type LegalSection } from "@/components/legal-document";
import { Navbar } from "@/components/library/navbar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Void",
  description:
    "The terms that govern your use of Void, including accounts, content, acceptable use, and AI features.",
};

const sections: LegalSection[] = [
  {
    title: "1. Acceptance of these terms",
    paragraphs: [
      "By creating an account or using Void, you agree to these Terms of Service. If you do not agree, please do not use the service. If you use Void on behalf of an organisation, you confirm that you have authority to bind that organisation to these terms.",
    ],
  },
  {
    title: "2. Who can use Void",
    paragraphs: [
      "You must be at least 13 years old, and old enough to consent to using online services in your country, to use Void. If you are a minor, you may only use Void with the involvement of a parent or guardian.",
    ],
  },
  {
    title: "3. Your account",
    bullets: [
      "Provide accurate account information and keep it up to date.",
      "Keep your password secure and do not share your account.",
      "You are responsible for activity that happens under your account.",
      "Tell us promptly if you believe your account has been compromised.",
    ],
  },
  {
    title: "4. Your content",
    paragraphs: [
      "You keep ownership of the text, images, and other material you create and publish on Void. You give us a worldwide, non-exclusive, royalty-free licence to host, store, reproduce, display, and distribute your published content for the purpose of operating and promoting the service.",
      "You are responsible for your content and for making sure you have the rights to publish it. Published posts, your name, and your profile image are visible to the public. Drafts remain private unless you publish them.",
      "We do not guarantee that your content will always be available. Keep your own backups of anything important.",
    ],
  },
  {
    title: "5. Acceptable use",
    paragraphs: ["You agree not to use Void to:"],
    bullets: [
      "Break any applicable law or regulation.",
      "Publish content that infringes copyright, trademarks, or other rights.",
      "Harass, threaten, defame, or discriminate against others.",
      "Distribute malware, phishing links, or spam.",
      "Impersonate another person or misrepresent your affiliation.",
      "Scrape, overload, or attempt to gain unauthorised access to the service.",
      "Abuse AI features, including using them to generate harmful or deceptive content.",
    ],
  },
  {
    title: "6. AI features",
    paragraphs: [
      "Void offers optional AI writing tools. AI-generated suggestions may be inaccurate, incomplete, or inappropriate. You are responsible for reviewing and editing anything generated before publishing it, and you should not rely on AI output for legal, medical, financial, or other professional advice.",
      "Your use of AI features is also subject to the terms of the model provider you select. We may change, limit, or discontinue AI features at any time.",
    ],
  },
  {
    title: "7. Our intellectual property",
    paragraphs: [
      "Void and its design, logo, software, and other service materials are owned by us or our licensors and are protected by intellectual property laws. These terms do not give you the right to use our branding without permission.",
      "If you send us feedback or suggestions, you allow us to use them without restriction or compensation.",
    ],
  },
  {
    title: "8. Third-party services and links",
    paragraphs: [
      "Void may link to third-party websites or use third-party providers for hosting, image storage, and AI features. We are not responsible for the content, policies, or practices of third parties.",
    ],
  },
  {
    title: "9. Suspension and termination",
    paragraphs: [
      "You may stop using Void at any time. We may suspend or terminate your access if you violate these terms, if required by law, or if your use poses a risk to the service or other users. Where reasonable, we will give you notice and an opportunity to export your content first.",
    ],
  },
  {
    title: "10. Disclaimer of warranties",
    paragraphs: [
      "Void is provided on an \"as is\" and \"as available\" basis. To the fullest extent permitted by law, we disclaim all warranties, whether express or implied, including fitness for a particular purpose, merchantability, and non-infringement. We do not warrant that the service will be uninterrupted, error-free, or secure.",
    ],
  },
  {
    title: "11. Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, Void and its operators will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss of data, profits, or goodwill arising from your use of the service. Our total liability for any claim relating to the service will not exceed the amount you paid us in the twelve months before the claim, or one hundred US dollars if you have not paid us anything.",
    ],
  },
  {
    title: "12. Indemnification",
    paragraphs: [
      "You agree to indemnify and hold harmless Void and its operators from any claims, damages, liabilities, and expenses arising from your content or your violation of these terms or applicable law.",
    ],
  },
  {
    title: "13. Changes to the service and terms",
    paragraphs: [
      "We may update, change, or discontinue parts of Void over time. We may also revise these terms; when we do, we will post the updated terms here and update the date above. Material changes will be communicated where practical. Continued use of the service after changes take effect means you accept the revised terms.",
    ],
  },
  {
    title: "14. Governing law",
    paragraphs: [
      "These terms are governed by the laws of India, without regard to conflict-of-law rules. Any disputes will be subject to the exclusive jurisdiction of the courts located there.",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main>
        <LegalDocument
          eyebrow="Legal"
          title="Terms of Service"
          updatedAt="December 8, 2026"
          intro="These terms govern your use of Void. They cover your account, the content you publish, acceptable behaviour, and the AI features built into the editor."
          sections={sections}
        />
      </main>
      <Footer />
    </>
  );
}
