"use client";

import Hero from "@/components/hero";
import { Navbar } from "@/components/library/navbar";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <>
      <Navbar
        logo={{
          label: "Void",
          href: "/",
          icon: <img src="/void.png" width={25} height={25} alt="" />,
        }}
      />
      <Hero />
      <Footer />
    </>
  );
}
