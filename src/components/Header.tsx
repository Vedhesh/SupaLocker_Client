import { Link, useNavigate } from "react-router-dom";
import { Key, Menu, User, Upload, Server, LogOut } from "lucide-react";
import { storage } from "@/lib/storage";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const Header = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = () => {
    storage.clear();
    navigate("/login", { replace: true });
  };

  const NavIconButton = ({
    to,
    icon: Icon,
    label,
    isRed = false,
    onClick,
  }: {
    to?: string;
    icon: React.ElementType;
    label: string;
    isRed?: boolean;
    onClick?: () => void;
  }) => {
    const buttonClass = `h-9 w-9 ${
      isRed
        ? "text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
        : "text-primary-dark hover:text-primary-blue hover:bg-primary-dark/10"
    } transition-colors`;

    const buttonContent = to ? (
      <Button variant="ghost" size="icon" asChild className={buttonClass}>
        <Link to={to} onClick={onClick}>
          <Icon className="h-5 w-5" />
          <span className="sr-only">{label}</span>
        </Link>
      </Button>
    ) : (
      <Button
        variant="ghost"
        size="icon"
        onClick={onClick}
        className={buttonClass}
      >
        <Icon className="h-5 w-5" />
        <span className="sr-only">{label}</span>
      </Button>
    );

    return (
      <Tooltip>
        <TooltipTrigger asChild>{buttonContent}</TooltipTrigger>
        <TooltipContent>
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    );
  };

  const NavLinks = () => (
    <>
      <NavIconButton
        to="/identity"
        icon={User}
        label="Identity"
        onClick={() => setMobileMenuOpen(false)}
      />
      <NavIconButton
        to="/upload"
        icon={Upload}
        label="Upload"
        onClick={() => setMobileMenuOpen(false)}
      />
      <NavIconButton
        to="/credentials"
        icon={Server}
        label="Credentials"
        onClick={() => setMobileMenuOpen(false)}
      />
      <NavIconButton
        icon={LogOut}
        label="Sign out"
        isRed={true}
        onClick={() => {
          setMobileMenuOpen(false);
          handleSignOut();
        }}
      />
    </>
  );

  return (
    <TooltipProvider>
      <header className="border-b border-border bg-card shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link to="/" className="flex items-center gap-2 group">
                  <div className="p-2 bg-gradient-primary rounded-lg group-hover:scale-105 transition-transform">
                    <Key className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
                  </div>
                  <span className="text-xl sm:text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                    SupaLocker
                  </span>
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>Return to dashboard</p>
              </TooltipContent>
            </Tooltip>

            <nav className="hidden md:flex items-center gap-2">
              <NavLinks />
            </nav>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[250px] sm:w-[300px]">
                <nav className="flex flex-col gap-4 mt-8">
                  <div className="flex flex-col gap-2">
                    <Link
                      to="/identity"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <User className="h-5 w-5 text-primary-dark" />
                      <span className="text-sm font-medium">Identity</span>
                    </Link>
                    <Link
                      to="/upload"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Upload className="h-5 w-5 text-primary-dark" />
                      <span className="text-sm font-medium">Upload</span>
                    </Link>
                    <Link
                      to="/credentials"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Server className="h-5 w-5 text-primary-dark" />
                      <span className="text-sm font-medium">Credentials</span>
                    </Link>
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left"
                    >
                      <LogOut className="h-5 w-5 text-red-500" />
                      <span className="text-sm font-medium text-red-500">Sign out</span>
                    </button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </TooltipProvider>
  );
};
