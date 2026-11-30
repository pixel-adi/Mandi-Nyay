"use client";

import React from "react";
import { Lottie } from "lottie-react";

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
  return <Lottie src={src} autoplay loop={loop} className={className} />;
}
