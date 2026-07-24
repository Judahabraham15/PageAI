import { useLocation } from "react-router-dom";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = useLocation().pathname;

  return (
    <div key={pathname} className="animate-page-in">
      {children}
    </div>
  );
}
