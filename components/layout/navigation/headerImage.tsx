import { motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { curtain } from "./anim";

// Every photo is stacked in the same box. When the hovered link changes, the
// previous photo lifts up out of the box to reveal the new one sitting under it.
// All photos stay mounted so the one underneath is always loaded.
export const HeaderImage = ({
  images,
  index,
}: {
  images: { src: string; alt: string }[];
  index: number;
}) => {
  const [shown, setShown] = useState<{
    current: number;
    previous: number | null;
  }>({ current: index, previous: null });
  if (index !== shown.current) {
    setShown({ current: index, previous: shown.current });
  }

  return (
    <div className="relative hidden h-112.5 w-125 overflow-hidden lg:block">
      {images.map(({ src, alt }, i) => {
        const isCurrent = i === shown.current;
        const isLifting = i === shown.previous;
        return (
          <motion.div
            key={i}
            variants={curtain}
            initial={false}
            animate={isLifting ? "lift" : "rest"}
            style={{ zIndex: isLifting ? 2 : isCurrent ? 1 : 0 }}
            aria-hidden={!isCurrent}
            className="absolute inset-0"
          >
            <Image
              src={`/images/${src}`}
              fill={true}
              sizes="500px"
              alt={isCurrent ? alt : ""}
              className="object-cover"
            />
          </motion.div>
        );
      })}
    </div>
  );
};
