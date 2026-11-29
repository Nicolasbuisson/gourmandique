import {
  animate,
  motion,
  motionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { curtainSpring, curtainTween } from "./anim";

type Photo = {
  // How far the photo has lifted out of its box: 0 in place, 100 gone.
  lift: MotionValue<number>;
  // Where the lift is heading, so an animation isn't restarted towards the
  // target it already has.
  target: number;
  // The photo's place in the stacking order.
  z: MotionValue<number>;
  // Photos out of sight are hidden. Otherwise, with the box on a fractional
  // pixel, the blended edges of the stacked photos show as a faint line.
  visibility: MotionValue<"visible" | "hidden">;
};

// Every photo is stacked in the same box. Hovering a link lifts every photo
// above that link's photo out of the box, like curtains, and settles it and
// every photo below it in place. A photo that isn't moving is always revealed
// from below; only one caught mid-move comes back down. Each photo moves on
// from wherever it is, so hovering quickly back and forth never makes one
// jump, and there is never more than one animation per photo.
export const HeaderImage = ({
  images,
  index,
}: {
  images: { src: string; alt: string }[];
  index: number;
}) => {
  // `order` lists the photos from bottom to top, starting with the first one
  // shown on top. Both are changed in place, outside React's rendering.
  const [stack] = useState(() => {
    const order = images.map((_, i) => i).filter((i) => i !== index);
    order.push(index);
    const photos: Photo[] = images.map((_, i) => ({
      lift: motionValue(0),
      target: 0,
      z: motionValue(order.indexOf(i + 1)),
      visibility: motionValue(i === index ? "visible" : "hidden"),
    }));
    return { order, photos };
  });

  useEffect(() => {
    const { order, photos } = stack;
    const isAtRest = ({ lift, target }: Photo, at: number) =>
      target === at && lift.get() === at;
    const findTopInPlace = () =>
      order.findLastIndex((i) => isAtRest(photos[i]!, 0));
    // Shows only the photos that can be seen: the topmost one in place and
    // those above it that haven't lifted clean out of the box.
    const updateVisibility = () => {
      const topInPlace = findTopInPlace();
      order.forEach((i, z) => {
        const photo = photos[i]!;
        const isHidden = z < topInPlace || isAtRest(photo, 100);
        photo.visibility.set(isHidden ? "hidden" : "visible");
      });
    };

    // A photo that isn't moving is out of sight: either hidden under one
    // that's fully in place, or lifted clean out of the box. It can be put
    // back in place just below the topmost photo in place without the move
    // showing, and is then revealed as everything above it lifts. There's
    // always at least one photo in place.
    const hovered = photos[index]!;
    let position = order.indexOf(index);
    const topInPlace = findTopInPlace();
    if (position < topInPlace || isAtRest(hovered, 100)) {
      order.splice(position, 1);
      position = position < topInPlace ? topInPlace - 1 : topInPlace;
      order.splice(position, 0, index);
      // `jump` also ends any animation, so one still running out of sight
      // can't carry on once the photo is put back.
      hovered.lift.jump(0);
      hovered.target = 0;
    }

    order.forEach((i, z) => {
      const photo = photos[i]!;
      photo.z.set(z);
      const target = z > position ? 100 : 0;
      if (target === photo.target) return;
      photo.target = target;
      animate(photo.lift, target, {
        ...(photo.lift.isAnimating() ? curtainSpring : curtainTween),
        onComplete: updateVisibility,
      });
    });
    updateVisibility();
  }, [index, stack]);

  return (
    <div className="relative hidden h-112.5 w-125 overflow-hidden lg:block">
      {images.map(({ src, alt }, i) => (
        <CurtainPhoto
          key={i}
          src={src}
          alt={alt}
          isCurrent={i === index}
          lift={stack.photos[i]!.lift}
          z={stack.photos[i]!.z}
          visibility={stack.photos[i]!.visibility}
        />
      ))}
    </div>
  );
};

const CurtainPhoto = ({
  src,
  alt,
  isCurrent,
  lift,
  z,
  visibility,
}: {
  src: string;
  alt: string;
  isCurrent: boolean;
  lift: MotionValue<number>;
  z: MotionValue<number>;
  visibility: Photo["visibility"];
}) => {
  const y = useTransform(lift, (v) => `${-v}%`);
  return (
    <motion.div
      style={{ y, zIndex: z, visibility }}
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
};
