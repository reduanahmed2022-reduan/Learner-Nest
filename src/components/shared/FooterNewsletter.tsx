"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";

export function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSending(true);
    Promise.resolve().then(() => {
      toast.success("You're on the list! Watch your inbox for new courses.");
      setEmail("");
      setSending(false);
    });
  }

  return (
    <form onSubmit={subscribe} className="mt-5">
      <label htmlFor="footer-email" className="sr-only">
        Email address
      </label>
      <div className="flex overflow-hidden rounded-[4px] border border-white/15 bg-white/5">
        <input
          id="footer-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Your email address"
          className="h-11 min-w-0 flex-1 bg-transparent px-4 text-sm text-white outline-none placeholder:text-white/40"
        />
        <button
          type="submit"
          disabled={sending}
          aria-label="Subscribe"
          className="grid w-12 shrink-0 place-items-center bg-[var(--ml-accent)] text-white transition hover:bg-[var(--ml-accent-dark)] disabled:opacity-60"
        >
          <Send className="size-4" />
        </button>
      </div>
      <p className="mt-2 text-[11px] text-white/40">
        New courses and study notes. No noise, unsubscribe anytime.
      </p>
    </form>
  );
}

export default FooterNewsletter;
