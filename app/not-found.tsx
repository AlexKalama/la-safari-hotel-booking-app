import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-navy-950 text-sand-50">
      <div className="absolute inset-0 -z-10">
        <Image src="/images/recreation.jpg" alt="" fill priority sizes="100vw" quality={65} className="animate-kenburns object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/30 to-navy-950" />
      </div>
      <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[18%] select-none text-center font-serif text-[clamp(10rem,38vw,34rem)] italic leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.2px_rgba(215,191,157,0.35)]">
        404
      </div>
      <div className="relative mx-auto w-full max-w-[96rem] px-5 pb-16 pt-40 sm:px-8 md:pb-24">
        <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-yellow-300">Page not found</p>
        <h1 className="mt-5 font-serif text-[clamp(3.6rem,10vw,10rem)] leading-[0.84] tracking-[-0.045em]">
          Drifted out <em className="text-yellow-300">to sea.</em>
        </h1>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-sand-100/75">This page has wandered off with the tide. Let us take you somewhere better.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="group inline-flex items-center gap-3 rounded-full bg-sand-50 py-3.5 pl-6 pr-3 text-sm font-semibold text-navy-900 transition hover:bg-yellow-300">
            Back home
            <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-sand-50 transition-transform duration-500 group-hover:rotate-[-45deg]">
              <ArrowRight size={15} />
            </span>
          </Link>
          <Link href="/rooms" className="inline-flex items-center rounded-full border border-sand-50/40 px-6 py-3.5 text-sm font-semibold transition hover:bg-sand-50/10">
            See the rooms
          </Link>
        </div>
      </div>
    </section>
  );
}
