import { Img } from "@/components/elements";
import { motion } from "framer-motion";

const LandingPageLoader = () => {
  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      exit={{
        opacity: 0,
      }}
      transition={{
        duration: 0.3,
      }}
      className="flex flex-col items-center justify-center min-h-screen bg-primary"
      style={{ minHeight: "100svh" }}
    >
      <span className="flex flex-col items-center w-full relative" style={{ marginTop: 0 }}>
        {/* Animated hanging rope */}
        <motion.span
          initial={{ height: 0 }}
          animate={{ height: '5rem' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="w-1 block absolute left-1/2 -translate-x-1/2"
          style={{
            top: 0,
            backgroundImage:
              'repeating-linear-gradient(135deg, #bfa76a 0 2px, transparent 2px 4px), repeating-linear-gradient(-135deg, #bfa76a 0 2px, transparent 2px 4px), linear-gradient(#e2c275, #bfa76a)',
            backgroundSize: '6px 6px',
            backgroundRepeat: 'repeat',
            backgroundPosition: 'center',
            backgroundColor: '#e2c275',
            borderRadius: '2px',
            boxShadow: '0 0 2px #bfa76a',
          }}
        />
        {/* Animated swinging logo with modern style */}
        <motion.span
          initial={{ y: -120, rotate: -30, opacity: 0 }}
          animate={{
            y: 0,
            opacity: 1,
            rotate: [
              -30, 18, -14, 10, -7, 4, -2, 0, 2, -1, 0
            ],
          }}
          transition={{
            y: { type: 'spring', stiffness: 80, damping: 10, duration: 0.9 },
            rotate: {
              delay: 0.7,
              duration: 2.2,
              times: [0, 0.18, 0.32, 0.45, 0.57, 0.68, 0.78, 0.86, 0.92, 0.97, 1],
              ease: 'easeInOut',
            },
            opacity: { duration: 0.5 },
          }}
          className="inline-flex items-center justify-center h-28 w-28 z-20 animate-float"
          style={{ willChange: 'transform', marginTop: '5rem' }}
        >
          <Img
            src="/icons/ap.svg"
            alt="Aprameya Pattnaik"
            height="112"
            width="112"
            className="object-contain"
          />
        </motion.span>
      </span>
      <div className="text-center pt-4 pb-24">
        <h1 className="font-semibold text-primary dark:text-primary">Aprameya Pattnaik</h1>
        <p className="text-xs text-accent">Software Developer at Politikos</p>
      </div>
    </motion.div>
  );
};

export default LandingPageLoader;
