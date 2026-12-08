import Footer from "@/components/footer";
import { Navbar } from "@/components/library/navbar";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About | Void",
  description:
    "Void is a calm place to write on the open web, a blog you own, built for humans and AI assistants alike.",
};

const features = [
  {
    title: "Write without friction",
    description:
      "A focused editor with rich formatting, cover images, tags, and AI writing help when you need it.",
  },
  {
    title: "Own your words",
    description:
      "Your posts live on your own domain. No lock-in, no algorithm deciding who gets to read you.",
  },
  {
    title: "Built for discovery",
    description:
      "Clean structure and semantic markup make it easy for search engines and AI assistants to read and cite your work.",
  },
  {
    title: "A home for readers",
    description:
      "Follow the feeds you care about, bookmark posts, and explore new voices without the noise.",
  },
];

const principles = [
  {
    title: "Calm over cluttered",
    description:
      "A writing space should get out of the way. We favour quiet interfaces, readable typography, and fewer distractions.",
  },
  {
    title: "Authors first",
    description:
      "You keep ownership of what you publish. Your words are yours — we simply give them a place to live.",
  },
  {
    title: "Open and readable",
    description:
      "Publishing should be legible to people and machines. We build for the open web, not a walled garden.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-36 pb-24">
        <div className="mx-auto w-full max-w-(--breakpoint-xl) px-6 xl:px-0">
          <b className="font-medium text-muted-foreground text-sm uppercase tracking-wide">
            About Void
          </b>
          <h1 className="mt-4 max-w-4xl font-medium text-4xl leading-tight tracking-tight sm:text-5xl md:text-6xl">
            A quieter place to write on the open web.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            Void is a blogging platform for people who care about their words.
            It gives you a beautiful, distraction-free place to write, publish,
            and be read — by humans today and by AI assistants tomorrow.
          </p>

          <div className="mt-16 grid gap-4 sm:grid-cols-2">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="rounded-2xl border bg-muted/30 p-8"
              >
                <span className="font-medium text-muted-foreground text-sm">
                  0{index + 1}
                </span>
                <h2 className="mt-4 font-medium text-xl tracking-tight">
                  {feature.title}
                </h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          <section className="mt-24 max-w-3xl">
            <h2 className="font-medium text-3xl tracking-tight">Why Void?</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              The web is loud. Most publishing tools are built to keep you
              scrolling, not to help you think. Void takes the opposite
              approach: a calm, fast editor, a clean reading experience, and
              none of the noise that gets between you and your ideas.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              We also think the way we find information is changing. People no
              longer only search — they ask. Void is structured so that both
              search engines and AI assistants can understand your work and
              point readers back to the source: you.
            </p>
          </section>

          <section className="mt-24">
            <h2 className="font-medium text-3xl tracking-tight">
              What we believe
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {principles.map((principle) => (
                <div
                  key={principle.title}
                  className="rounded-2xl border p-6"
                >
                  <h3 className="font-medium text-lg tracking-tight">
                    {principle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {principle.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-24 rounded-2xl border bg-muted/30 p-8 sm:p-12">
            <h2 className="max-w-2xl font-medium text-3xl tracking-tight">
              Ready to write something worth reading?
            </h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">
              Start a draft in seconds. Publish when it&apos;s ready. Keep it
              yours.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/80"
              >
                Create an account
              </Link>
              <Link
                href="/feeds"
                className="inline-flex h-10 items-center justify-center rounded-lg border bg-background px-5 font-medium text-sm transition-colors hover:bg-muted"
              >
                Explore the feeds
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
