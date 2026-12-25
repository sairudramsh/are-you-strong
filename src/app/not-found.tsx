import Link from "next/link";
import { HoloPanel } from "@/components/HoloPanel";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <HoloPanel className="w-full p-8 sm:p-10">
        <p className="font-display text-4xl font-extrabold text-sky-300">404</p>
        <h1 className="mt-3 font-display text-xl font-bold uppercase tracking-[0.08em] text-[#eef6ff]">
          Route Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          This sector does not exist in the current system build.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block border border-sky-400/75 bg-gradient-to-r from-sky-500/25 to-purple-600/30 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#eef6ff]"
        >
          Return to System Home
        </Link>
      </HoloPanel>
    </div>
  );
}
