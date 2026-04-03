import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// ─── Types ──────────────────────────────────────────────────────────────────
interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface ConfettiPiece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  shape: "circle" | "rect" | "triangle";
}

interface BalloonConfig {
  id: number;
  left: number;
  delay: number;
  duration: number;
  emoji: string;
}

interface HeartConfig {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
function getTimeLeft(): TimeLeft {
  const now = new Date();
  const target = new Date(2026, 3, 14, 0, 0, 0); // April 14, 2026
  const diff = Math.max(0, target.getTime() - now.getTime());

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

function padTwo(n: number): string {
  return String(n).padStart(2, "0");
}

const CONFETTI_COLORS = [
  "#E6C36A",
  "#C9A14A",
  "#F9A8D4",
  "#D946EF",
  "#8B5566",
  "#F472B6",
  "#FBBF24",
  "#A78BFA",
  "#FCD34D",
  "#FB7185",
];

const BALLOON_EMOJIS = ["🎈", "🎀", "🎈", "💜", "🎈", "💛"];

function generateConfetti(count: number): ConfettiPiece[] {
  const shapes: ("circle" | "rect" | "triangle")[] = [
    "circle",
    "rect",
    "triangle",
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 6,
    duration: 4 + Math.random() * 5,
    size: 4 + Math.random() * 8,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    shape: shapes[Math.floor(Math.random() * shapes.length)],
  }));
}

function generateBalloons(count: number): BalloonConfig[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: 2 + (i % 3) * 5 + Math.random() * 3,
    delay: i * 3.5,
    duration: 12 + Math.random() * 8,
    emoji: BALLOON_EMOJIS[i % BALLOON_EMOJIS.length],
  }));
}

function generateHearts(count: number): HeartConfig[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: 5 + Math.random() * 90,
    delay: Math.random() * 8,
    duration: 6 + Math.random() * 6,
    size: 14 + Math.random() * 16,
  }));
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function ConfettiRain({ pieces }: { pieces: ConfettiPiece[] }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 10 }}
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            width: p.shape === "rect" ? `${p.size * 1.6}px` : `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            borderRadius:
              p.shape === "circle" ? "50%" : p.shape === "rect" ? "2px" : "0",
            clipPath:
              p.shape === "triangle"
                ? "polygon(50% 0%, 0% 100%, 100% 100%)"
                : undefined,
            opacity: 0.9,
          }}
        />
      ))}
    </div>
  );
}

function FloatingBalloons({ balloons }: { balloons: BalloonConfig[] }) {
  return (
    <>
      {balloons.map((b) => (
        <span
          key={b.id}
          className="balloon"
          style={{
            left: `${b.left}%`,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.duration}s`,
            fontSize: "2.8rem",
          }}
        >
          {b.emoji}
        </span>
      ))}
    </>
  );
}

function FloatingHearts({ hearts }: { hearts: HeartConfig[] }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 6 }}
    >
      {hearts.map((h) => (
        <span
          key={h.id}
          className="heart-particle"
          style={{
            left: `${h.left}%`,
            bottom: "20%",
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
            fontSize: `${h.size}px`,
          }}
        >
          💗
        </span>
      ))}
    </div>
  );
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="countdown-number text-5xl md:text-6xl lg:text-7xl font-bold"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {padTwo(value)}
      </div>
      <div
        className="text-xs md:text-sm font-medium tracking-[0.2em] uppercase mt-1"
        style={{
          color: "rgba(246, 240, 232, 0.75)",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function CountdownSeparator() {
  return (
    <span
      className="countdown-number text-4xl md:text-5xl font-bold mb-4"
      style={{ opacity: 0.6 }}
    >
      :
    </span>
  );
}

function WishCard({
  icon,
  title,
  message,
  delay = 0,
}: {
  icon: string;
  title: string;
  message: string;
  delay?: number;
}) {
  return (
    <motion.div
      className="wish-card-hover gold-border-card rounded-2xl p-7 md:p-8 relative overflow-hidden"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
    >
      {/* Subtle corner decorations */}
      <div
        className="absolute top-3 left-3 text-2xl opacity-30 sparkle"
        style={{ animationDuration: "2s", animationDelay: `${delay}s` }}
      >
        ✦
      </div>
      <div
        className="absolute bottom-3 right-3 text-2xl opacity-30 sparkle"
        style={{ animationDuration: "2.5s", animationDelay: `${delay + 0.5}s` }}
      >
        ✦
      </div>

      <div className="text-4xl mb-4">{icon}</div>
      <h3
        className="section-title text-xl md:text-2xl mb-3"
        style={{ color: "#9A7530" }}
      >
        {title}
      </h3>
      <p
        className="leading-relaxed text-sm md:text-base"
        style={{ color: "#4A3B38", fontFamily: "'DM Sans', sans-serif" }}
      >
        {message}
      </p>
      <p className="script-font text-xl mt-4" style={{ color: "#C9A14A" }}>
        — Your Love 💛
      </p>
    </motion.div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function App() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft());
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  // Static refs to avoid re-generating on every render
  const confettiRef = useRef<ConfettiPiece[]>(generateConfetti(28));
  const balloonsRef = useRef<BalloonConfig[]>(generateBalloons(6));
  const heartsRef = useRef<HeartConfig[]>(generateHearts(12));

  // Countdown tick
  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  // Active section detection
  useEffect(() => {
    const sectionIds = ["home", "countdown", "wishes", "cake"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { threshold: 0.4 },
    );

    for (const sectionId of sectionIds) {
      const el = document.getElementById(sectionId);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const navLinks = [
    { id: "home", label: "Home" },
    { id: "countdown", label: "Countdown" },
    { id: "wishes", label: "Wishes" },
    { id: "cake", label: "Cake" },
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#F4E7E5" }}>
      {/* ── HEADER ─────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 w-full"
        style={{
          backgroundColor: "#F3EFE8",
          borderBottom: "1px solid rgba(201, 161, 74, 0.25)",
          boxShadow: "0 2px 12px rgba(43, 37, 34, 0.08)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎂</span>
            <span
              className="section-title text-base md:text-lg tracking-widest uppercase"
              style={{ color: "#9A7530", letterSpacing: "0.15em" }}
            >
              TUNAJ'S B'DAY BASH
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                data-ocid={`nav.${link.id}.link`}
                onClick={() => scrollTo(link.id)}
                className={`nav-link bg-transparent border-none cursor-pointer ${
                  activeSection === link.id ? "active" : ""
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Mobile hamburger */}
          <button
            type="button"
            data-ocid="nav.mobile.toggle"
            className="md:hidden p-2 rounded-lg"
            style={{ color: "#9A7530" }}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <svg
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              role="img"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              <title>{menuOpen ? "Close menu" : "Open menu"}</title>
              {menuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile dropdown nav */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden overflow-hidden"
              style={{
                backgroundColor: "#F3EFE8",
                borderTop: "1px solid rgba(201,161,74,0.2)",
              }}
            >
              <div className="flex flex-col gap-1 px-4 py-3">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    data-ocid={`nav.mobile.${link.id}.link`}
                    onClick={() => scrollTo(link.id)}
                    className={`nav-link text-left py-2 bg-transparent border-none cursor-pointer ${
                      activeSection === link.id ? "active" : ""
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── HERO SECTION ────────────────────────────────────────────── */}
      <section
        id="home"
        className="relative w-full overflow-hidden"
        style={{ minHeight: "100vh" }}
      >
        {/* Background image */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-bg.dim_1600x900.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        {/* Overlay */}
        <div className="absolute inset-0 hero-overlay" />

        {/* Confetti */}
        <ConfettiRain pieces={confettiRef.current} />

        {/* Balloons */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <FloatingBalloons balloons={balloonsRef.current} />
        </div>

        {/* Floating hearts */}
        <FloatingHearts hearts={heartsRef.current} />

        {/* Content */}
        <div className="relative z-20 max-w-6xl mx-auto px-4 md:px-8 py-20 md:py-32 min-h-screen flex flex-col justify-center">
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-12 lg:gap-16">
            {/* Left: main heading + countdown */}
            <div className="flex-1 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <p
                  className="text-sm md:text-base tracking-[0.3em] uppercase mb-3 font-medium"
                  style={{
                    color: "rgba(230, 195, 106, 0.9)",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  ✦ A Special Celebration ✦
                </p>

                <h1 className="hero-happy text-3xl md:text-4xl lg:text-5xl mb-2">
                  HAPPY BIRTHDAY,
                </h1>

                <h2
                  className="hero-name name-shimmer text-4xl md:text-5xl lg:text-6xl xl:text-7xl mb-8"
                  style={{ color: "#E6C36A" }}
                >
                  Nufayet Nowreen Tunaj!
                </h2>
              </motion.div>

              {/* Countdown */}
              <motion.div
                id="countdown"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="inline-flex items-center gap-3 md:gap-5 px-6 py-5 rounded-2xl"
                style={{
                  background: "rgba(43, 37, 34, 0.45)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(201, 161, 74, 0.35)",
                }}
              >
                <CountdownUnit value={timeLeft.days} label="Days" />
                <CountdownSeparator />
                <CountdownUnit value={timeLeft.hours} label="Hours" />
                <CountdownSeparator />
                <CountdownUnit value={timeLeft.minutes} label="Minutes" />
                <CountdownSeparator />
                <CountdownUnit value={timeLeft.seconds} label="Seconds" />
              </motion.div>

              <motion.p
                className="mt-4 text-sm tracking-widest uppercase"
                style={{
                  color: "rgba(230, 195, 106, 0.7)",
                  fontFamily: "'DM Sans', sans-serif",
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
              >
                Until Your Special Day
              </motion.p>
            </div>

            {/* Right: wish paragraph */}
            <motion.div
              className="flex-none max-w-sm w-full lg:w-80 xl:w-96 text-center lg:text-right"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.6 }}
            >
              <div
                className="rounded-2xl p-6 md:p-7"
                style={{
                  background: "rgba(43, 37, 34, 0.4)",
                  backdropFilter: "blur(16px)",
                  border: "1px solid rgba(230, 195, 106, 0.3)",
                }}
              >
                <p
                  className="script-font text-3xl mb-3"
                  style={{ color: "#E6C36A" }}
                >
                  My Dearest,
                </p>
                <p
                  className="text-sm md:text-base leading-relaxed mb-4"
                  style={{
                    color: "rgba(246, 240, 232, 0.92)",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  Before the world wakes up on April 14th, I want to be the
                  first to say — you deserve every smile, every ray of sunshine,
                  and every beautiful moment this birthday brings.
                </p>
                <p
                  className="script-font text-2xl"
                  style={{ color: "#E6C36A" }}
                >
                  April 14, 2026 🌸
                </p>
              </div>
            </motion.div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
          >
            <svg
              width="28"
              height="28"
              fill="none"
              stroke="rgba(230,195,106,0.7)"
              strokeWidth="2"
              viewBox="0 0 24 24"
              role="img"
              aria-label="Scroll down"
            >
              <title>Scroll down</title>
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </motion.div>
        </div>
      </section>

      {/* ── MESSAGE CARDS ───────────────────────────────────────────── */}
      <section
        className="py-20 md:py-24"
        style={{ backgroundColor: "#F4E7E5" }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p
              className="script-font text-4xl mb-2"
              style={{ color: "#C9A14A" }}
            >
              From the heart
            </p>
            <h2
              className="section-title text-3xl md:text-4xl"
              style={{ color: "#2B2522" }}
            >
              To My Everything
            </h2>
            <div
              className="mx-auto mt-4"
              style={{
                width: "80px",
                height: "3px",
                background:
                  "linear-gradient(90deg, transparent, #C9A14A, transparent)",
              }}
            />
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Special Message card */}
            <motion.div
              className="wish-card-hover rounded-2xl p-8 md:p-10 relative overflow-hidden"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 24px rgba(43, 37, 34, 0.10)",
                border: "1px solid rgba(201, 161, 74, 0.2)",
              }}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              {/* Decorative top-right ornament */}
              <div
                className="absolute top-4 right-4 text-5xl opacity-10"
                style={{ color: "#C9A14A" }}
              >
                ♥
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl pulse-gold"
                  style={{ backgroundColor: "rgba(201, 161, 74, 0.15)" }}
                >
                  💌
                </div>
                <h3
                  className="section-title text-2xl md:text-3xl"
                  style={{ color: "#9A7530" }}
                >
                  A Special Message
                </h3>
              </div>

              <p
                className="text-base leading-8 mb-4"
                style={{
                  color: "#4A3B38",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                My dearest Nufayet Nowreen Tunaj, as your birthday approaches,
                my heart overflows with gratitude and love. You are the light
                that brightens my darkest days, the warmth that lingers in every
                memory we've shared, and the dream I didn't know I was waiting
                for.
              </p>
              <p
                className="text-base leading-8 mb-4"
                style={{
                  color: "#4A3B38",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Every sunrise reminds me of you — beautiful, golden, and full of
                possibility. On this day that the universe chose to gift you to
                the world, I am endlessly thankful that it also gifted you to
                me.
              </p>
              <p
                className="text-base leading-8"
                style={{
                  color: "#4A3B38",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                May this birthday be the beginning of a year filled with joy,
                laughter, and all the love you deserve — and more.
              </p>

              <div
                className="mt-6 pt-5"
                style={{ borderTop: "1px solid rgba(201, 161, 74, 0.2)" }}
              >
                <p
                  className="script-font text-2xl"
                  style={{ color: "#C9A14A" }}
                >
                  With all my love, always 💛
                </p>
              </div>
            </motion.div>

            {/* Right: Cake + Make a Wish */}
            <motion.div
              id="cake"
              className="wish-card-hover rounded-2xl p-8 md:p-10 relative overflow-hidden flex flex-col items-center"
              style={{
                backgroundColor: "#FFFFFF",
                boxShadow: "0 4px 24px rgba(43, 37, 34, 0.10)",
                border: "1px solid rgba(201, 161, 74, 0.2)",
              }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <div className="flex items-center gap-3 mb-4 self-start">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                  style={{ backgroundColor: "rgba(201, 161, 74, 0.15)" }}
                >
                  🕯️
                </div>
                <h3
                  className="section-title text-2xl md:text-3xl"
                  style={{ color: "#9A7530" }}
                >
                  Make a Wish!
                </h3>
              </div>

              {/* Animated candle flames */}
              <div className="flex justify-center gap-2 mb-2 text-2xl">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="flame"
                    style={{ animationDelay: `${i * 0.12}s` }}
                  >
                    🔥
                  </span>
                ))}
              </div>

              {/* Cake image */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 4,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
                className="w-52 h-52 md:w-64 md:h-64 mx-auto my-2"
              >
                <img
                  src="/assets/generated/birthday-cake-transparent.dim_600x600.png"
                  alt="Birthday cake for Nufayet Nowreen Tunaj"
                  className="w-full h-full object-contain drop-shadow-2xl"
                />
              </motion.div>

              <p
                className="text-center text-sm md:text-base leading-relaxed mt-2"
                style={{
                  color: "#4A3B38",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                Close your eyes, Tunaj. Make the most beautiful wish your heart
                holds. Every candle flame carries my love, my prayers, and my
                hopes for you.
              </p>

              <motion.button
                type="button"
                data-ocid="hero.primary_button"
                className="gold-btn mt-5 px-8 py-3 rounded-full text-sm font-semibold tracking-wider uppercase"
                style={{
                  color: "#2B2522",
                  fontFamily: "'DM Sans', sans-serif",
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                🎂 Blow the Candles!
              </motion.button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── WISHES WALL ─────────────────────────────────────────────── */}
      <section
        id="wishes"
        className="py-20 md:py-24"
        style={{ backgroundColor: "#EFE3E1" }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p
              className="script-font text-4xl mb-2"
              style={{ color: "#C9A14A" }}
            >
              Birthday Wishes
            </p>
            <h2
              className="section-title text-3xl md:text-4xl"
              style={{ color: "#2B2522" }}
            >
              For My Beloved Tunaj
            </h2>
            <div
              className="mx-auto mt-4"
              style={{
                width: "80px",
                height: "3px",
                background:
                  "linear-gradient(90deg, transparent, #C9A14A, transparent)",
              }}
            />
            <p
              className="mt-4 max-w-xl mx-auto text-sm md:text-base leading-relaxed"
              style={{ color: "#6B5550", fontFamily: "'DM Sans', sans-serif" }}
            >
              These words flow from the deepest corner of my heart, only for you
              — Nufayet Nowreen Tunaj.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <WishCard
              icon="🌹"
              title="You Are My Universe"
              message="Tunaj, in a world full of ordinary moments, you are my extraordinary. Your smile is the most beautiful thing I've ever been blessed to witness. On your birthday, I wish the universe returns to you every ounce of happiness you've brought into my life. Happy Birthday, my love — you deserve all the stars in the sky."
              delay={0}
            />
            <WishCard
              icon="✨"
              title="A Thousand Wishes"
              message="If I had a thousand wishes, every single one would be for your happiness, your health, and your dreams coming true. You are the reason I believe in magic, Tunaj. May this beautiful year ahead be filled with everything your heart desires, and may every day remind you just how deeply you are cherished."
              delay={0.15}
            />
            <WishCard
              icon="🌸"
              title="Growing Together"
              message="Another year older, but to me, you only grow more beautiful — inside and out. Watching you bloom into the incredible woman you are fills my heart with the most indescribable pride and love. On April 14th, I celebrate not just your birthday, but every beautiful thing you are, Nufayet Nowreen Tunaj."
              delay={0.3}
            />
            <WishCard
              icon="💫"
              title="My Favorite Adventure"
              message="Life with you is my favorite adventure — every day with you feels like discovering something new and wonderful. As your birthday draws near, I want you to know that being yours is the greatest gift I could ever receive. Here's to you, to us, and to every beautiful chapter still to come. I love you, Tunaj."
              delay={0.45}
            />
          </div>

          {/* Center signature */}
          <motion.div
            className="text-center mt-14"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div
              className="inline-flex flex-col items-center gap-3 px-10 py-6 rounded-2xl"
              style={{
                background:
                  "linear-gradient(135deg, rgba(201,161,74,0.12), rgba(139,85,102,0.1))",
                border: "1px solid rgba(201, 161, 74, 0.3)",
              }}
            >
              <span className="text-4xl">💝</span>
              <p className="script-font text-3xl" style={{ color: "#C9A14A" }}>
                Happy Birthday, My Love
              </p>
              <p
                className="text-sm tracking-widest uppercase"
                style={{
                  color: "#8B5566",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                April 14, 2026 — A Day as Special as You
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────── */}
      <footer className="py-10 md:py-12" style={{ backgroundColor: "#8B5566" }}>
        <div className="max-w-6xl mx-auto px-4 md:px-8 text-center">
          <p
            className="script-font text-3xl md:text-4xl mb-3"
            style={{ color: "#F6EFEA" }}
          >
            Love &amp; Wishes for Tunaj
          </p>
          <p
            className="text-sm tracking-widest uppercase mb-2"
            style={{
              color: "rgba(246, 239, 234, 0.75)",
              fontFamily: "'DM Sans', sans-serif",
              letterSpacing: "0.15em",
            }}
          >
            Celebrating Nufayet Nowreen Tunaj's Special Day
          </p>
          <p
            className="text-sm mb-6"
            style={{
              color: "rgba(246, 239, 234, 0.65)",
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            April 14, 2026 🌸
          </p>

          <div
            className="border-t pt-6"
            style={{ borderColor: "rgba(246, 239, 234, 0.2)" }}
          >
            <p
              className="text-xs"
              style={{
                color: "rgba(246, 239, 234, 0.5)",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Made with ❤️ and endless love · &copy; {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
