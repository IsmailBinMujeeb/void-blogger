export interface LegalSection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

export function LegalDocument({
  eyebrow,
  title,
  updatedAt,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="pt-36 pb-20">
      <div className="mx-auto w-full max-w-3xl px-6">
        <b className="font-medium text-muted-foreground text-sm uppercase tracking-wide">
          {eyebrow}
        </b>
        <h1 className="mt-3 font-medium text-4xl tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Last updated: {updatedAt}
        </p>

        <p className="mt-8 text-lg leading-relaxed text-muted-foreground md:text-xl">
          {intro}
        </p>

        <div className="mt-14 flex flex-col gap-12">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-medium text-2xl tracking-tight">
                {section.title}
              </h2>

              {section.paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-3 leading-relaxed text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-xl border bg-muted/40 p-6">
          <h2 className="font-medium text-lg tracking-tight">
            Questions about this policy?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Email us at{" "}
            <a
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="mailto:ismailbinmujeeb@gmail.com"
            >
              ismailbinmujeeb@gmail.com
            </a>{" "}
            and we&apos;ll get back to you.
          </p>
        </div>
      </div>
    </div>
  );
}
