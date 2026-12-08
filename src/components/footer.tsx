"use client";

import {
  GithubLogoIcon,
  XLogoIcon,
  LinkedinLogoIcon,
} from "@phosphor-icons/react";
import Link from "next/link";

const links = [
  {
    title: "About",
    href: "/about",
  },
  {
    title: "Contact",
    href: "/contact-us",
  },
  {
    title: "Terms of Service",
    href: "/terms",
  },
  {
    title: "Privacy Policy",
    href: "/privacy",
  },
];

const Footer = () => {
  return (
    <footer className="border-t bg-background px-6 py-2">
      <div className="mx-auto w-full max-w-screen-2xl divide-y">
        <div className="flex flex-col items-center justify-between gap-4 px-2 pt-3 pb-5 sm:flex-row">
          <Link className="flex items-center gap-2" href="/">
            <img src="/void.png" width={25} height={25} alt="" />
            <span className="font-medium text-xl">Void</span>
          </Link>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-medium text-sm">
            {links.map(({ title, href }) => (
              <li key={title}>
                <Link href={href}>{title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col-reverse items-center justify-between gap-4 px-2 pt-4 pb-2 sm:flex-row">
          <p className="font-medium text-muted-foreground text-sm">
            Made with 💙 by{" "}
            <Link href="https://ismail.is-a.dev/" className="underline italic">
              Ismail Bin Mujeeb
            </Link>
            .
          </p>

          <div className="flex items-center gap-4">
            <Link href="https://www.linkedin.com/in/ismailbinmujeeb/">
              <LinkedinLogoIcon className="h-5 w-5 text-muted-foreground" />
            </Link>
            <Link href="https://x.com/IsmailBinMujeeb">
              <XLogoIcon className="h-5 w-5 text-muted-foreground" />
            </Link>
            <Link href="https://github.com/ismailBinMujeeb/">
              <GithubLogoIcon className="h-5 w-5 text-muted-foreground" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
