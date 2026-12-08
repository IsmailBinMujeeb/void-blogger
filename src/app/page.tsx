"use client";

import Hero from "@/components/hero";
import { Navbar } from "@/components/library/navbar";
import Stats from "@/components/stats";
import Testimonials from "@/components/testimonials";
import FAQ from "@/components/faq";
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
      <Stats />
      <Testimonials/>
      <FAQ/>
      <Footer />
    </>
  );
}
