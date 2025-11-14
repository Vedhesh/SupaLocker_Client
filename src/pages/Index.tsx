import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import {
  Key,
  Upload,
  FileText,
  Share2,
  ShieldCheck,
  Ban,
  HelpCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Tilt from "react-parallax-tilt";
import { storage } from "@/lib/storage";

const Index = () => {
  const [did, setDid] = useState<string | null>(null);

  useEffect(() => {
    const storedDid = storage.getDID();
    setDid(storedDid);
  }, []);
  const features = [
    {
      title: "Identity",
      description: "Generate and manage your decentralized identity",
      icon: Key,
      href: "/identity",
      gradient: "from-primary-dark to-primary-blue",
    },
    {
      title: "Upload",
      description: "Upload documents and create verifiable credentials",
      icon: Upload,
      href: "/upload",
      gradient: "from-primary-blue to-primary-teal",
    },
    {
      title: "Credentials",
      description: "View and manage your verifiable credentials",
      icon: FileText,
      href: "/credentials",
      gradient: "from-primary-teal to-accent",
    },
    {
      title: "Share",
      description: "Selectively share credential fields",
      icon: Share2,
      href: "/share",
      gradient: "from-accent to-primary-blue",
    },
    {
      title: "Verify",
      description: "Verify the authenticity of credentials",
      icon: ShieldCheck,
      href: "/verify",
      gradient: "from-primary-blue to-primary-dark",
    },
    {
      title: "Revoke",
      description: "Revoke access to compromised credentials",
      icon: Ban,
      href: "/revoke",
      gradient: "from-destructive to-destructive/80",
    },
  ];

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <GradientBar />

        <main className="container mx-auto px-4 py-12">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8 sm:mb-12">
              <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4 px-4">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  Decentralized Credential Vault
                </h1>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 text-primary-dark cursor-help flex-shrink-0 hover:text-primary-blue transition-colors" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Start by creating a credential, in the upload tab.</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Secure, private, and verifiable credential management powered by
                decentralized identity
              </p>
              {did && (
                <div className="mt-6 flex justify-center">
                  <Tilt
                    className="w-full max-w-2xl"
                    tiltMaxAngleX={20}
                    tiltMaxAngleY={20}
                    perspective={1000}
                    transitionSpeed={1500}
                    scale={1.05}
                    glareEnable={true}
                    glareMaxOpacity={0.15}
                    glareColor="#ffffff"
                    glarePosition="all"
                  >
                    <Card className="p-4 sm:p-6 border-border shadow-md parallax-card">
                      <div className="text-center parallax-text-container">
                        <p className="text-xs sm:text-sm text-muted-foreground mb-2 parallax-text-label">
                          Your Decentralized Identity
                        </p>
                        <p className="text-sm sm:text-base font-mono text-foreground break-all parallax-text-did">
                          {did}
                        </p>
                      </div>
                    </Card>
                  </Tilt>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => (
                <Link key={feature.title} to={feature.href}>
                  <Card className="p-6 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer border-border h-full group">
                    <div
                      className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.gradient} mb-4 group-hover:scale-110 transition-transform`}
                    >
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2 text-foreground">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </Card>
                </Link>
              ))}
            </div>

            <div className="mt-12 sm:mt-16 p-6 sm:p-8 bg-gradient-subtle rounded-xl border border-border">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-foreground">
                Getting Started
              </h2>
              <ol className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    1
                  </span>
                  <span>Generate your decentralized identity (DID) in the Identity section</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    2
                  </span>
                  <span>Upload PDF documents to create verifiable credentials</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    3
                  </span>
                  <span>Manage, share, and verify your credentials securely</span>
                </li>
              </ol>
            </div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
};

export default Index;
