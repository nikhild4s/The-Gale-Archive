import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Clinical query input form styled with Tailwind CSS.
 * Enforces a minimum 16px input font size to prevent mobile iOS auto-zoom distortion.
 */
export default function InputForm({ onSubmit, disabled }) {
  const [prompt, setPrompt] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || disabled) return;

    onSubmit(trimmed);
    setPrompt('');
    inputRef.current?.focus();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-[#d4c5b0]/15 pt-5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="flex w-full items-center rounded-full border border-[#d4c5b0]/15 bg-white/[0.03] p-1.5 transition-all duration-300 focus-within:border-[#d4c5b0] focus-within:bg-white/[0.05] focus-within:shadow-[0_0_24px_rgba(212,197,176,0.08)] md:p-2"
      >
        <input
          ref={inputRef}
          type="text"
          name="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          readOnly={disabled}
          placeholder="Enter your clinical query..."
          required
          autoFocus
          className="min-w-0 flex-1 bg-transparent px-4 font-serif text-[16px] leading-normal text-[#f2eee3] placeholder:italic placeholder:text-[#9e9589] focus:outline-none md:px-6 md:text-[1.15rem]"
        />

        <motion.button
          type="submit"
          disabled={disabled || !prompt.trim()}
          whileHover={disabled ? undefined : { y: -1.5 }}
          whileTap={disabled ? undefined : { scale: 0.97 }}
          className="shrink-0 cursor-pointer rounded-full bg-[#f2eee3] px-4 py-2.5 font-sans text-[0.75rem] font-semibold tracking-[1px] whitespace-nowrap text-[#0f0d0c] uppercase transition-all duration-300 hover:opacity-90 hover:shadow-[0_4px_15px_rgba(212,197,176,0.22)] disabled:cursor-not-allowed disabled:opacity-35 md:px-6 md:py-3 md:text-[0.8rem]"
        >
          {disabled ? 'Extracting...' : 'Extract Data'}
        </motion.button>
      </form>
    </motion.div>
  );
}
