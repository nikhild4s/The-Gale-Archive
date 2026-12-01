import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const THOUGHT_PHRASES = [
  '> Parsing clinical taxonomy...',
  '> Cross-referencing Gale Database...',
  '> Isolating key pathological markers...',
  '> Synthesizing medical literature...',
  '> Evaluating diagnostic criteria...',
  '> Aligning symptom vectors...',
  '> Querying peer-reviewed entries...',
  '> Formatting evidence-based response...',
];

/**
 * Ambient dark-mode canvas with interactive archival particles,
 * breathing radial sepia aurora, vignette, and clinical thought logs.
 */
export default function AmbientBackground({ isThinking = false }) {
  const canvasRef = useRef(null);
  const [thoughtLogs, setThoughtLogs] = useState([]);

  // Interactive HTML5 particle/dot-field canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -1000, y: -1000 };
    const particleCount = Math.min(75, Math.floor((width * height) / 22000));

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -Math.random() * 0.25 - 0.06,
      radius: Math.random() * 1.4 + 0.5,
      alpha: Math.random() * 0.32 + 0.1,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130 && dist > 0) {
          const force = (130 - dist) / 130;
          p.x += (dx / dist) * force * 0.85;
          p.y += (dy / dist) * force * 0.85;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 197, 176, ${p.alpha})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // Floating clinical thought logs during active RAG inference
  useEffect(() => {
    if (!isThinking) return undefined;

    const timeouts = [];

    const spawnLog = () => {
      const id = `${Date.now()}-${Math.random()}`;
      const text = THOUGHT_PHRASES[Math.floor(Math.random() * THOUGHT_PHRASES.length)];
      const side = Math.random() > 0.5 ? 'left' : 'right';
      const offsetY = Math.round(Math.random() * 36 - 18);

      setThoughtLogs((prev) => [...prev.slice(-5), { id, text, side, offsetY }]);

      const removeTimer = setTimeout(() => {
        setThoughtLogs((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
      timeouts.push(removeTimer);
    };

    const initialTimer = setTimeout(() => {
      setThoughtLogs([]);
      spawnLog();
    }, 0);
    timeouts.push(initialTimer);
    const interval = setInterval(spawnLog, 950);

    return () => {
      clearInterval(interval);
      timeouts.forEach(clearTimeout);
    };
  }, [isThinking]);

  const activeLogs = isThinking ? thoughtLogs : [];
  const leftLogs = activeLogs.filter((log) => log.side === 'left');
  const rightLogs = activeLogs.filter((log) => log.side === 'right');

  return (
    <>
      {/* Soft Breathing Sepia Aurora */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 10%, rgba(43, 36, 29, 0.9) 0%, transparent 62%)',
        }}
        animate={{
          opacity: [0.35, 0.85, 0.35],
          scale: [1, 1.12, 1],
          y: ['0%', '-2%', '0%'],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Interactive Particle Dust Field */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
      />

      {/* Subtle Vignette Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 hidden md:block"
        style={{ boxShadow: 'inset 0 0 240px rgba(0, 0, 0, 0.95)' }}
      />

      {/* Clinical Grid Marginalia Rails */}
      <motion.aside
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.8, delay: 0.6 }}
        className="marginalia-ticks-left pointer-events-none fixed top-0 left-0 z-[3] hidden h-screen w-[60px] items-center justify-center border-r border-[#d4c5b0]/15 xl:flex"
      >
        <span
          className="font-sans text-[0.6rem] tracking-[4px] text-[#9e9589]/40 uppercase"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          Clinical Knowledge Retrieval
        </span>
      </motion.aside>

      <motion.aside
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.8, delay: 0.6 }}
        className="marginalia-ticks-right pointer-events-none fixed top-0 right-0 z-[3] hidden h-screen w-[60px] items-center justify-center border-l border-[#d4c5b0]/15 xl:flex"
      >
        <span
          className="font-sans text-[0.6rem] tracking-[4px] text-[#9e9589]/40 uppercase"
          style={{ writingMode: 'vertical-rl' }}
        >
          Natural Language Inference
        </span>
      </motion.aside>

      {/* Asymmetrical Floating Thought Logs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[40%] left-[60px] z-[2] hidden h-[60vh] w-[calc(50vw-480px)] -translate-y-1/2 flex-col justify-center gap-6 px-8 text-left xl:flex"
      >
        <AnimatePresence>
          {leftLogs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              animate={{ opacity: 0.45, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -14, filter: 'blur(4px)' }}
              transition={{ duration: 0.7, ease: 'easeInOut' }}
              style={{ marginTop: `${log.offsetY}px` }}
              className="font-serif text-[0.95rem] italic text-[#d4c5b0]"
            >
              {log.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-[60%] right-[60px] z-[2] hidden h-[60vh] w-[calc(50vw-480px)] -translate-y-1/2 flex-col justify-center gap-6 px-8 text-right xl:flex"
      >
        <AnimatePresence>
          {rightLogs.map((log) => (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, y: -14, filter: 'blur(4px)' }}
              animate={{ opacity: 0.45, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 14, filter: 'blur(4px)' }}
              transition={{ duration: 0.7, ease: 'easeInOut' }}
              style={{ marginTop: `${log.offsetY}px` }}
              className="font-serif text-[0.95rem] italic text-[#d4c5b0]"
            >
              {log.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
