import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import { Toaster } from "sonner";
import ReactQueryProvider from "@/components/ReactQueryProvider";
import { Analytics } from "@vercel/analytics/next"
import { Agentation } from "agentation";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Sensai - AI Career Coach",
  description: "AI-powered career coaching platform",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.className}`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <ReactQueryProvider>
              {children}
              <Toaster richColors />
            </ReactQueryProvider>
          </ThemeProvider>
              <Analytics/>
              <>
      {/* Your application */}
      {<Agentation />}
    </>
        </body>
      </html>
    </ClerkProvider>

  );
}
