import Image from "next/image";
import { SandField } from "@/components/auth/sand-field";

// Split screen: a photograph and big type on the left (desktop), the form floating
// over a field of sand that moves with your cursor on the right.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-[calc(100svh-72px)] bg-navy-950 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden lg:block">
        <Image src="/images/login.jpg" alt="" fill priority sizes="50vw" quality={72} className="animate-kenburns object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-navy-950/40" />
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-12 text-sand-50">
          <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-yellow-300">La Safari Hotel · Mombasa</p>
          <p className="mt-5 font-serif text-[clamp(4rem,7.5vw,8rem)] leading-[0.82] tracking-[-0.045em]">
            Karibu
            <br />
            <em className="text-yellow-300">tena.</em>
          </p>
          <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-sand-100/75">“Welcome back” in Swahili. Your rooms, dates and receipts, all in one place.</p>
        </div>
      </aside>

      <section
        className="relative flex items-center justify-center overflow-hidden px-4 py-14 sm:px-8"
        style={{ backgroundImage: "radial-gradient(520px circle at var(--mx, 60%) var(--my, 40%), rgba(168,116,76,0.22), transparent 60%)" }}
      >
        <SandField />
        <div className="relative z-10 flex w-full justify-center">{children}</div>
      </section>
    </div>
  );
}
