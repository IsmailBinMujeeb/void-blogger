"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
} from "@/components/ui/accordion";

const faq = [
  {
    question: "What is Void?",
    answer:
      "Void is a modern blogging and publishing platform where writers, creators, and readers come together to share ideas, publish stories, and explore content across different topics.",
  },
  {
    question: "How do I start writing on Void?",
    answer:
      "Getting started is easy! Create a free account, head to your dashboard, and use our built-in editor to write, format, and publish your stories. You can save drafts and publish whenever you're ready.",
  },
  {
    question: "Is Void free to use?",
    answer:
      "Yes, Void offers a free plan that allows you to create an account, write articles, and publish your stories. Additional features and premium capabilities may be available through paid plans.",
  },
  {
    question: "Can I earn money by publishing on Void?",
    answer:
      "Void aims to empower creators and writers. Monetization opportunities may be available through eligible creator programs and premium features. Stay tuned for updates on earning opportunities.",
  },
  {
    question: "Can I edit or delete my published articles?",
    answer:
      "Absolutely! You can edit, update, or delete your published articles directly from your dashboard. This gives you complete control over your content, even after publishing.",
  },
  {
    question: "Can I follow my favorite writers?",
    answer:
      "Yes! Void makes it easy to discover and follow your favorite writers. Stay updated with their latest stories and explore content that matches your interests.",
  },
  {
    question: "What kind of content can I publish on Void?",
    answer:
      "You can publish blogs, personal stories, tutorials, technology articles, creative writing, opinions, and much more. As long as your content follows our community guidelines, you're welcome to share your ideas.",
  },
  {
    question: "How can I grow my audience on Void?",
    answer:
      "Publish consistently, write engaging content, use relevant tags, and share your articles with your audience. Interact with other writers and readers to build connections and grow your presence on Void.",
  },
  {
    question: "Do I own the content I publish on Void?",
    answer:
      "Yes! You retain ownership and copyright of the original content you create and publish on Void. By publishing, you grant Void the permissions necessary to host, display, and distribute your content on the platform.",
  },
  {
    question: "How can I contact Void support?",
    answer:
      "We're here to help! If you have questions, encounter an issue, or need assistance, reach out to our support team through the contact page or the official support email listed on our website.",
  },
];

const FAQ = () => {
  const [value, setValue] = useState<string>();

  return (
    <div className="px-6 py-20 bg-secondary">
      <div className="mx-auto w-full max-w-(--breakpoint-lg)">
        <h2 className="font-medium text-[2.4rem] tracking-tight">
          Everything you need to know
        </h2>

        <div className="mt-6 grid w-full gap-x-10 md:grid-cols-2">
          <Accordion
            className="w-full"
            onValueChange={(val) => setValue(val[0])}
            value={value ? [value] : []}
          >
            {faq.slice(0, 5).map(({ question, answer }, index) => (
              <AccordionItem key={question} value={`question-${index}`}>
                <AccordionPrimitive.Header className="flex">
                  <AccordionPrimitive.Trigger
                    className={cn(
                      "flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[aria-expanded=true]>svg]:rotate-45",
                      "text-start text-lg",
                    )}
                  >
                    {question}
                    <PlusIcon className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200" />
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionContent className="text-pretty text-base text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <Accordion
            className="w-full"
            onValueChange={(val) => setValue(val[0])}
            value={value ? [value] : []}
          >
            {faq.slice(5).map(({ question, answer }, index) => (
              <AccordionItem key={question} value={`question-${index + 5}`}>
                <AccordionPrimitive.Header className="flex">
                  <AccordionPrimitive.Trigger
                    className={cn(
                      "flex flex-1 items-center justify-between py-4 font-medium tracking-tight transition-all hover:underline [&[aria-expanded=true]>svg]:rotate-45",
                      "text-start text-lg",
                    )}
                  >
                    {question}
                    <PlusIcon className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200" />
                  </AccordionPrimitive.Trigger>
                </AccordionPrimitive.Header>
                <AccordionContent className="text-pretty text-base text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
