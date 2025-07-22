"use client";
import React from "react";
import { HeroData } from "@schemas/HERO";

export default function Hero({ data }: { data: HeroData }) {
  return (
    <section className="w-full py-24 flex flex-col items-center text-center bg-slate-100">
      <h1 className="text-4xl font-bold max-w-3xl">{data.headline}</h1>
      {data.subheadline && <p className="mt-4 text-lg text-slate-600 max-w-2xl">{data.subheadline}</p>}
      {data.ctaLabel && data.ctaHref && (
        <a
          href={data.ctaHref}
          className="mt-8 inline-block px-6 py-3 rounded bg-black text-white hover:opacity-80 transition"
        >
          {data.ctaLabel}
        </a>
      )}
    </section>
  );
}
