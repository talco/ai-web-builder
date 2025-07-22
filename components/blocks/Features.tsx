"use client";
import React from "react";
import { FeatureData } from "@schemas/FEATURES";

export default function Features({ data }: { data: FeatureData }) {
  return (
    <section className="w-full py-16 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <h2 className="text-3xl font-semibold mb-10">{data.title}</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {data.items.map((item, i) => (
            <div key={i} className="p-4 border rounded-lg">
              <h3 className="text-xl font-medium mb-2">{item.heading}</h3>
              <p className="text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
