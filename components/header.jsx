import React from "react";
import Link from "next/link";
import Image from "next/image";
import { checkUser } from "@/lib/checkUser";
import { auth } from "@clerk/nextjs/server";
import HeaderActions from "./header-actions";

export default async function Header() {
  await checkUser();
  const { userId } = await auth();

  return (
    <header className="fixed top-0 w-full border-b border-white/20 bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href={!userId ? "/" : "/dashboard"}>
          <Image
            src="/logo.png"
            alt="Sensai Logo"
            width={200}
            height={60}
            loading="eager"
            className="h-9 sm:h-11 md:h-12 py-1 w-auto object-contain"
          />
        </Link>

        <HeaderActions isSignedIn={Boolean(userId)} />
      </nav>
    </header>
  );
}