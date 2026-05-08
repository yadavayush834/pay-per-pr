"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Caveat, Walter_Turncoat, Indie_Flower } from "next/font/google";

const caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"] });
const walter = Walter_Turncoat({ subsets: ["latin"], weight: ["400"] });
const indie = Indie_Flower({ subsets: ["latin"], weight: ["400"] });

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

export default function Home() {
  return (
    <div className="relative h-screen w-full overflow-hidden text-[#e2e8f0] selection:bg-white/20">
      {/* Full screen video background (fixed so it stays behind everything) */}
      <div className="fixed inset-0 z-0 bg-black">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        >
          <source src="/a84c3d73-a404-4c79-a3d8-787d6b4ead46.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-black/90" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center space-x-3">
              <span className={`${caveat.className} font-bold text-2xl tracking-tight text-white`}>
                pay-per PR
              </span>
            </div>
            <div>
              <WalletMultiButton className="!bg-white/10 !backdrop-blur-sm border border-white/20 !rounded-full !px-6 hover:!bg-white/20 transition-all !font-semibold !text-sm" />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero / Landing Section */}
      <div className="relative z-10 flex flex-col justify-center h-[calc(100vh-56px)] pl-8 md:pl-32 lg:pl-48">
        
        {/* Title Section */}
        <div className="relative inline-block">
          {/* Top handwritten 'pay-per' with stars */}
          <div className="flex items-center gap-3 ml-2">
            <svg width="30" height="30" viewBox="0 0 100 100" className="text-[#e2e8f0] fill-current -rotate-12 animate-pulse">
              <path d="M50 10 C50 40 40 50 10 50 C40 50 50 60 50 90 C50 60 60 50 90 50 C60 50 50 40 50 10 Z" />
              <path d="M25 15 C25 25 20 30 10 30 C20 30 25 35 25 45 C25 35 30 30 40 30 C30 30 25 25 25 15 Z" transform="scale(0.5) translate(30, -10)" />
            </svg>

            <span className={`${caveat.className} text-5xl md:text-6xl font-bold tracking-wider pt-2 -rotate-3`}>
              pay-per
            </span>

            <svg width="25" height="25" viewBox="0 0 100 100" className="text-[#e2e8f0] fill-current rotate-12 ml-3">
              <path d="M50 10 C50 40 40 50 10 50 C40 50 50 60 50 90 C50 60 60 50 90 50 C60 50 50 40 50 10 Z" />
            </svg>
          </div>

          {/* Huge 'PR' text */}
          <div className={`${walter.className} text-[80px] md:text-[110px] leading-none tracking-widest pl-8 drop-shadow-lg`}>
            PR
          </div>
        </div>

        {/* Menu and Hourglass Section */}
        <div className="flex items-center mt-2 pl-10 gap-10">
          {/* Menu Items */}
          <div className={`${indie.className} flex flex-col items-start gap-0.5 text-2xl md:text-3xl tracking-widest`}>
            <Link href="/explore" className="group relative flex items-center text-[#cbd5e1] transition-all hover:text-white hover:scale-105 origin-left">
              <span className="mr-2 opacity-80 group-hover:opacity-100">-</span>
              explore
              <span className="ml-2 opacity-80 group-hover:opacity-100">-</span>
            </Link>
            <Link href="/create" className="group relative flex items-center text-[#cbd5e1] transition-all hover:text-white hover:scale-105 origin-left">
              <span className="mr-2 opacity-80 group-hover:opacity-100">-</span>
              create
              <span className="ml-2 opacity-80 group-hover:opacity-100">-</span>
            </Link>
            <Link href="/dashboard" className="group relative flex items-center text-[#cbd5e1] transition-all hover:text-white hover:scale-105 origin-left">
              <span className="mr-2 opacity-80 group-hover:opacity-100">-</span>
              dashboard
              <span className="ml-2 opacity-80 group-hover:opacity-100">-</span>
            </Link>
            <Link href="/achievements" className="group relative flex items-center text-[#cbd5e1] transition-all hover:text-white hover:scale-105 origin-left">
              <span className="mr-2 opacity-80 group-hover:opacity-100">-</span>
              achievements
              <span className="ml-2 opacity-80 group-hover:opacity-100">-</span>
            </Link>
            <Link href="/about" className="group relative flex items-center text-[#cbd5e1] transition-all hover:text-white hover:scale-105 origin-left">
              <span className="mr-2 opacity-80 group-hover:opacity-100">-</span>
              about
              <span className="ml-2 opacity-80 group-hover:opacity-100">-</span>
            </Link>
          </div>

          {/* Hourglass Icon */}
          <div className="ml-4 opacity-90 animate-[pulse_4s_ease-in-out_infinite]">
            <svg width="80" height="96" viewBox="0 0 100 120" className="stroke-[#e2e8f0] fill-none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="20" y1="10" x2="80" y2="10" strokeWidth="6" className="animate-[wiggle_2s_infinite]" />
              <line x1="15" y1="110" x2="85" y2="110" strokeWidth="6" />
              <path d="M 30 10 C 30 40, 45 55, 50 60 C 45 65, 30 80, 30 110" />
              <path d="M 70 10 C 70 40, 55 55, 50 60 C 55 65, 70 80, 70 110" />
              <path d="M 35 30 L 65 30 C 60 45, 52 55, 50 60 C 48 55, 40 45, 35 30 Z" className="fill-[#94a3b8]/40 stroke-none" />
              <path d="M 50 60 C 45 75, 35 100, 35 100 L 65 100 C 65 100, 55 75, 50 60 Z" className="fill-[#94a3b8]/40 stroke-none" />
              <circle cx="50" cy="75" r="2" className="fill-[#e2e8f0] stroke-none animate-[bounce_1s_infinite]" />
              <circle cx="50" cy="85" r="2" className="fill-[#e2e8f0] stroke-none animate-[bounce_1s_infinite_0.2s]" />
            </svg>
          </div>
        </div>

        {/* Small constellation */}
        <div className="absolute top-32 right-[20%] lg:right-[30%] opacity-60">
           <svg width="150" height="150" viewBox="0 0 150 150" className="stroke-[#e2e8f0] fill-none">
             <path d="M 20 20 L 70 50 L 120 10" strokeWidth="1" strokeDasharray="4 4" className="opacity-50" />
             <path d="M 70 50 L 100 120" strokeWidth="1" strokeDasharray="4 4" className="opacity-50" />
             <path d="M 20 15 L 20 25 M 15 20 L 25 20" strokeWidth="2" className="opacity-80" />
             <path d="M 70 45 L 70 55 M 65 50 L 75 50" strokeWidth="2" className="opacity-80" />
             <path d="M 120 5 L 120 15 M 115 10 L 125 10" strokeWidth="2" className="opacity-80" />
             <path d="M 100 115 L 100 125 M 95 120 L 105 120" strokeWidth="2" className="opacity-80" />
           </svg>
        </div>
      </div>
    </div>
  );
}
