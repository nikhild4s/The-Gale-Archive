import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

const SAMPLE_QUERIES = [
  'What are the symptoms of iron deficiency anemia?',
  'Explain type 2 diabetes management',
  'What causes acute bronchitis?',
];

/**
 * Normalize bold inline headings into structured markdown headings
 * for consistent editorial presentation.
 */
function formatClinicalMarkdown(rawText) {
  if (!rawText) return '';
  return rawText.replace(/\*\*(.*?)\*\*\s+(?=[A-Z])/g, '\n### $1\n\n');
}

/**
 * Typewriter renderer inspired by React Bits text animations.
 * Progressively reveals assistant markdown while keeping live formatting intact.
 */
function TypewriterMarkdown({ content, animate, onProgress, onComplete }) {
  const formatted = formatClinicalMarkdown(content);
  const [visibleCount, setVisibleCount] = useState(animate ? 0 : formatted.length);
  const onProgressRef = useRef(onProgress);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onProgressRef.current = onProgress;
    onCompleteRef.current = onComplete;
  }, [onProgress, onComplete]);

  useEffect(() => {
    if (!animate) return undefined;

    let index = 0;
    let timerId;

    const step = () => {
      index = Math.min(index + 3, formatted.length);
      setVisibleCount(index);
      onProgressRef.current?.();

      if (index < formatted.length) {
        const delay = Math.random() * 14 + 8;
        timerId = setTimeout(step, delay);
      } else {
        onCompleteRef.current?.();
      }
    };

    timerId = setTimeout(step, 20);
    return () => clearTimeout(timerId);
  }, [formatted, animate]);

  const displayedText = animate ? formatted.slice(0, visibleCount) : formatted;

  return (
    <div className="gale-markdown">
      <ReactMarkdown>{displayedText}</ReactMarkdown>
    </div>
  );
}

/**
 * Clinical heartbeat loader displayed while waiting for Flask RAG synthesis.
 */
function HeartbeatLoader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-start gap-2"
    >
      <span className="font-sans text-[0.7rem] tracking-[1.5px] text-[#9e9589] uppercase">
        Analysis
      </span>
      <div className="pl-4 md:pl-6">
        <motion.span
          aria-label="Synthesizing clinical response"
          className="inline-block font-serif text-[2.4rem] leading-none font-light text-[#d4c5b0]"
          animate={{
            scale: [0.85, 1.22, 0.92, 1.22, 0.85],
            opacity: [0.5, 1, 0.7, 1, 0.5],
            textShadow: [
              '0 0 0px rgba(212,197,176,0)',
              '0 0 16px rgba(212,197,176,0.75)',
              '0 0 4px rgba(212,197,176,0.2)',
              '0 0 16px rgba(212,197,176,0.75)',
              '0 0 0px rgba(212,197,176,0)',
            ],
          }}
          transition={{
            duration: 1.25,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          +
        </motion.span>
      </div>
    </motion.div>
  );
}

const HERO_WORDS = ['Understand', 'your', 'health'];

/**
 * Scrollable chat area handling the blurred-reveal Hero state,
 * clinical message feed, typewriter markdown output, and loading/error states.
 */
export default function ChatInterface({
  messages,
  isLoading,
  error,
  onSelectSample,
  onTypingComplete,
}) {
  const scrollContainerRef = useRef(null);

  const scrollToBottom = () => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, error]);

  return (
    <main
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto py-6 pr-2 md:py-8 md:pr-4"
    >
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-6 border-l-2 border-red-500/80 bg-red-500/10 px-4 py-3 font-sans text-[0.9rem] text-red-200"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {messages.length === 0 && !isLoading ? (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <h2 className="mb-4 font-serif text-[2.2rem] leading-[1.12] font-normal text-[#f2eee3] md:text-[3.5rem]">
            <span className="inline-flex flex-wrap justify-center gap-x-3">
              {HERO_WORDS.map((word, index) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 36, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.85,
                    delay: 0.1 + index * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </span>
            <br />
            <motion.em
              initial={{ opacity: 0, y: 36, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                duration: 0.9,
                delay: 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="inline-block italic text-[#d4c5b0]"
            >
              with clinical precision.
            </motion.em>
          </h2>

          <motion.p
            initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.9,
              delay: 0.6,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="max-w-[500px] font-serif text-[1.05rem] text-[#9e9589] md:text-[1.2rem]"
          >
            Clear, evidence-based answers mapped directly from the encyclopedia.
          </motion.p>

          {/* Subtle Sample Clinical Prompts */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap justify-center gap-2.5"
          >
            {SAMPLE_QUERIES.map((query) => (
              <motion.button
                key={query}
                type="button"
                onClick={() => onSelectSample(query)}
                whileHover={{ y: -2, borderColor: 'rgba(212, 197, 176, 0.45)' }}
                whileTap={{ scale: 0.98 }}
                className="cursor-pointer rounded-full border border-[#d4c5b0]/15 bg-[#d4c5b0]/[0.03] px-4 py-1.5 font-sans text-[0.76rem] text-[#d4c5b0]/85 transition-colors hover:bg-[#d4c5b0]/[0.08] hover:text-[#f2eee3]"
              >
                {query}
              </motion.button>
            ))}
          </motion.div>
        </div>
      ) : (
        <div className="flex flex-col gap-10 text-left">
          {messages.map((msg) =>
            msg.role === 'user' ? (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, x: 24, y: 16, filter: 'blur(8px)' }}
                animate={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-end gap-2"
              >
                <span className="pr-2 font-sans text-[0.7rem] tracking-[1.5px] text-[#9e9589] uppercase">
                  You
                </span>
                <div className="max-w-[95%] rounded-[20px_20px_0_20px] border border-[#d4c5b0]/15 bg-[#d4c5b0]/[0.06] px-5 py-3.5 text-left font-serif text-[1.15rem] leading-[1.45] text-[#f2eee3] shadow-[0_4px_15px_rgba(0,0,0,0.12)] md:max-w-[85%] md:px-6 md:py-4 md:text-[1.35rem]">
                  {msg.content}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-start gap-2"
              >
                <span className="font-sans text-[0.7rem] tracking-[1.5px] text-[#9e9589] uppercase">
                  Analysis
                </span>
                <div className="max-w-[95%] pl-3 font-serif text-[1.12rem] leading-[1.78] text-[#f2eee3] md:pl-6 md:text-[1.32rem]">
                  <TypewriterMarkdown
                    content={msg.content}
                    animate={Boolean(msg.animate)}
                    onProgress={scrollToBottom}
                    onComplete={() => onTypingComplete?.(msg.id)}
                  />
                </div>
              </motion.div>
            )
          )}

          <AnimatePresence>{isLoading && <HeartbeatLoader />}</AnimatePresence>
        </div>
      )}
    </main>
  );
}
