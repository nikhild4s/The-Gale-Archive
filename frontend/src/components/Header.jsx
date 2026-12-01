import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

/**
 * Editorial header featuring clinical branding badge, serif title,
 * and session reset action.
 */
export default function Header({ onReset, isResetting, hasMessages }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between border-b border-[#d4c5b0]/15 pb-6 md:pb-8"
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#d4c5b0] shadow-[0_0_8px_rgba(212,197,176,0.7)]" />
          <span className="font-sans text-[0.65rem] font-medium tracking-[2px] text-[#9e9589] uppercase md:text-[0.7rem]">
            Gale Encyclopedia of Medicine
          </span>
        </div>
        <h1 className="font-serif text-[1.6rem] font-normal tracking-[-0.5px] text-[#f2eee3] md:text-[2.2rem]">
          The Gale <em className="italic text-[#d4c5b0]">Archive</em>
        </h1>
      </div>

      <motion.button
        type="button"
        onClick={onReset}
        disabled={isResetting}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.97 }}
        className={`group flex cursor-pointer items-center gap-2 rounded-full border border-[#d4c5b0]/15 bg-[#d4c5b0]/[0.03] px-3.5 py-2 font-serif text-[0.9rem] italic transition-colors duration-300 hover:border-[#d4c5b0]/40 hover:text-[#f2eee3] disabled:cursor-not-allowed disabled:opacity-40 ${
          hasMessages ? 'text-[#d4c5b0]' : 'text-[#9e9589]'
        }`}
        title="Clear conversation history"
      >
        <RotateCcw className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-rotate-90" />
        <span>Reset Session</span>
      </motion.button>
    </motion.header>
  );
}
