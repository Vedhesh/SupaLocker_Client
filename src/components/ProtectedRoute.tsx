import { ReactElement, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { storage } from "@/lib/storage";

interface ProtectedRouteProps {
  children: ReactElement;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const navigate = useNavigate();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const user = storage.getUser();
    const did = storage.getDID();
    const token = localStorage.getItem("token");

    if (!user || !token) {
      navigate("/login", { replace: true });
      return;
    }

    if (!did) {
      navigate("/identity", { replace: true });
      return;
    }

    setAllowed(true);
  }, [navigate]);

  if (!allowed) return null;

  return children;
};
