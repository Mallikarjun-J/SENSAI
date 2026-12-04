import SiteShell from "@/components/site-shell";

const AuthLayout = ({ children }) => {
  return (
    <SiteShell>
      <div className="flex justify-center pt-40">{children}</div>
    </SiteShell>
  );
};

export default AuthLayout;