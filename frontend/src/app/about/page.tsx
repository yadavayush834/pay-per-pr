"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Caveat, Walter_Turncoat } from "next/font/google";
import { GitPullRequest, ShieldCheck, Zap } from "lucide-react";

const caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"] });
const walter = Walter_Turncoat({ subsets: ["latin"], weight: ["400"] });

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

export default function About() {
  return (
    <div className="min-h-screen bg-[#111827] text-[#e2e8f0] selection:bg-white/20">
      {/* Navigation */}
      <nav className="border-b border-white/10 backdrop-blur-md sticky top-0 z-50 bg-[#111827]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-6">
              <Link href="/">
                <span className={`${caveat.className} font-bold text-3xl tracking-tight text-white hover:text-white/80 transition-colors`}>
                  pay-per PR
                </span>
              </Link>
              <div className="h-6 w-px bg-white/20"></div>
              <span className="text-white/60 font-medium tracking-wide uppercase text-sm">About Us</span>
            </div>
            <div>
              <WalletMultiButton className="!bg-white/10 !backdrop-blur-sm border border-white/20 !rounded-full !px-8 hover:!bg-white/20 transition-all !font-semibold" />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className={`${walter.className} text-5xl tracking-widest mb-6`}>Our Hypothesis</h2>
          <p className="text-xl text-slate-300 leading-relaxed max-w-3xl mx-auto font-light">
            For the first time, building software is no longer gated by technical skill but by ideas and agency. 
            AI coding tools have compressed weeks of work into hours. The people who win in this environment are 
            the ones who have something they want to build, take initiative, and actually ship.
          </p>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-3xl p-10 backdrop-blur-md mb-12">
          <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Zap className="text-emerald-400 w-6 h-6" />
            What is pay-per PR?
          </h3>
          <p className="text-slate-300 leading-relaxed mb-6">
            <strong>pay-per PR</strong> is a decentralized bounty board built on the Solana blockchain. 
            It is designed to seamlessly connect open-source maintainers with developers who want to contribute 
            meaningful code and get compensated fairly and transparently.
          </p>
          <p className="text-slate-300 leading-relaxed">
            By leveraging Solana&apos;s low fees and high throughput, maintainers can lock USDC directly into a smart contract. 
            When a developer submits a valid Pull Request that gets merged into the repository, our automated GitHub Webhook Oracle 
            triggers the smart contract to instantly release the funds to the developer&apos;s wallet. No invoices, no delays, pure code.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-colors">
            <div className="bg-blue-500/20 w-12 h-12 rounded-full flex items-center justify-center mb-6">
              <GitPullRequest className="text-blue-400 w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">For Developers</h4>
            <p className="text-slate-400 leading-relaxed">
              Find open bounties on your favorite repositories, claim them directly via social media Blinks, and get paid 
              in USDC the moment your code is merged. Your contributions are your reputation.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 hover:bg-white/10 transition-colors">
            <div className="bg-purple-500/20 w-12 h-12 rounded-full flex items-center justify-center mb-6">
              <ShieldCheck className="text-purple-400 w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">For Maintainers</h4>
            <p className="text-slate-400 leading-relaxed">
              Incentivize contributions without the administrative overhead. Lock funds in trustless escrow, and let our 
              Oracle handle the payouts securely once you hit the merge button on GitHub.
            </p>
          </div>
        </div>

        <div className="text-center border-t border-white/10 pt-16">
          <h3 className={`${caveat.className} text-4xl text-white mb-6`}>Ready to start shipping?</h3>
          <Link href="/explore">
            <button className="bg-white text-black font-bold text-lg rounded-full px-10 py-4 hover:bg-gray-200 transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)]">
              Explore Bounties
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
