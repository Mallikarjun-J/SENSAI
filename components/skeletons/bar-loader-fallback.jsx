"use client";

import { BarLoader } from "react-spinners";

export function BarLoaderFallback() {
  return <BarLoader className="mt-4" width="100%" color="gray" />;
}
