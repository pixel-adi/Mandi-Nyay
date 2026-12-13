"use client";

import React from "react";
import { Lottie } from "lottie-react";
import { cn } from "@/lib/cn";

interface LottiePlayerProps {
  src: string;
  loop?: boolean;
  className?: string;
}

export function LottiePlayer({
  src,
  loop = true,
  className,
}: LottiePlayerProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden [&_svg]:h-full [&_svg]:w-full [&_canvas]:h-full [&_canvas]:w-full",
        className
      )}
    >
      <Lottie src={src} autoplay loop={loop} className="h-full w-full" />
    </div>
  );
}
