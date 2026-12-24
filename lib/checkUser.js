import "server-only";

import { currentUser } from "@clerk/nextjs/server"
import db from "./prisma";

export const checkUser = async () => {
    const user = await currentUser();

    if (!user) {
        return null;
    }

    const emailObj =
        user.primaryEmailAddress ??
        user.emailAddresses?.find((e) => e.verification?.status === "verified") ??
        user.emailAddresses?.[0];
    const email = emailObj?.emailAddress?.trim().toLowerCase();
    if (!email) {
        return null;
    }

    const name =
        [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || null;

    try {
        return await db.user.upsert({
            where: { clerkUserId: user.id },
            update: {},
            create: {
                clerkUserId: user.id,
                name,
                imageUrl: user.imageUrl,
                email,
            },
        });
    } catch (error) {
        // Only re-fetch on a concurrent clerkUserId race — never merge into another row on email collision.
        const target = error?.meta?.target;
        const isClerkIdCollision =
            error?.code === "P2002" &&
            (Array.isArray(target) ? target.includes("clerkUserId") : String(target || "").includes("clerkUserId"));
        if (isClerkIdCollision) {
            return await db.user.findUnique({ where: { clerkUserId: user.id } });
        }
        console.error("[checkUser] DB error:", error?.code ?? error?.name ?? "unknown");
        return null;
    }
}