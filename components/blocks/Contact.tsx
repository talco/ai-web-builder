"use client";
import { ContactData } from "@schemas/CONTACT";
import { useState } from "react";

export default function Contact({ data }: { data: ContactData }) {
  const [sent, setSent] = useState(false);
  
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await fetch("/api/contact", { method: "POST", body: formData });
    setSent(true);
  }
  if (sent) return <p className="p-8 text-center">Thanks! We&apos;ll be in touch.</p>;
  return (
    <section className="w-full py-16 bg-slate-50">
      <div className="max-w-xl mx-auto px-6">
        <h2 className="text-3xl font-semibold mb-4">{data.title}</h2>
        {data.description && <p className="mb-6 text-slate-600">{data.description}</p>}
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <input name="name" placeholder="Name" className="border p-2 rounded" required />
          <input name="email" type="email" placeholder="Email" className="border p-2 rounded" required />
          <textarea name="message" placeholder="Message" className="border p-2 rounded" rows={4} required />
          <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
            Send Message
          </button>
        </form>
      </div>
    </section>
  );
}
