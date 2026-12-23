import React from "react";
import SiteShell from "@/components/site-shell";

const MainLayout = ({ children }) => {
  return (
    <SiteShell>
      <div className="container mx-auto pt-24 pb-20 px-4 sm:px-6 lg:px-8 has-[[data-full-bleed]]:!max-w-none print:!max-w-none print:!p-0 print:!m-0">
        {children}
      </div>
    </SiteShell>
  );
};

export default MainLayout;