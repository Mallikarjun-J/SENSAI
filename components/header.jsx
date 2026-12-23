import React from "react";
import { checkUser } from "@/lib/checkUser";
import { auth } from "@clerk/nextjs/server";
import HeaderActions from "./header-actions";

export default async function Header() {
  await checkUser();
  const { userId } = await auth();

  return <HeaderActions isSignedIn={Boolean(userId)} />;
}