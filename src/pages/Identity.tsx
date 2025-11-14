import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { storage } from "@/lib/storage";
import { Copy, Key, CheckCircle2 } from "lucide-react";

const Identity = () => {
  const [did, setDid] = useState<string>("");
  const [publicKey, setPublicKey] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedDid = storage.getDID();
    const storedKey = storage.getPublicKey();
    if (storedDid) setDid(storedDid);
    if (storedKey) setPublicKey(storedKey);
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await api.generateDID();
      const didValue = (response as any).did;
      const publicKeyValue =
        (response as any).publicKeyEd25519 ??
        (response as any).publicKey ??
        (response as any).public_key ??
        (response as any).publickey;

      setDid(didValue);
      storage.setDID(didValue);

      if (publicKeyValue) {
        setPublicKey(publicKeyValue);
        storage.setPublicKey(publicKeyValue);
      } else {
        toast({
          title: "Warning",
          description: "DID generated but public key was not returned by the server",
        });
      }
      toast({
        title: "DID Generated",
        description: "Your decentralized identity has been created",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate DID",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (!did || !publicKey) return;
    navigate("/", { replace: true });
  };

  const handleRegister = async () => {
    if (!did || !publicKey) {
      toast({
        title: "Error",
        description: "Please generate a DID first",
        variant: "destructive",
      });
      return;
    }

    setRegistering(true);
    try {
      await api.registerDID(did, publicKey);
      setIsRegistered(true);
      toast({
        title: "DID Registered",
        description: "Your identity has been registered with the backend",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to register DID",
        variant: "destructive",
      });
    } finally {
      setRegistering(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-gradient-to-br from-[#0C2B4E] to-[#1A3D64] relative">
      <img
        src="/logo.png"
        alt="SupaLocker Logo"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 object-contain"
      />
      <div className="w-full max-w-lg">
        <div className="mb-6 sm:mb-8 text-center text-slate-100">
          <h1 className="text-2xl sm:text-3xl font-semibold px-2">
            Create your decentralized identity
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 px-2">
            Your DID is your cryptographic login for managing and sharing verifiable credentials.
          </p>
        </div>

        <Card className="p-4 sm:p-6 bg-[#0C2B4E]/90 border border-white/10 text-slate-100 shadow-xl">
          {!did ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Key className="h-5 w-5 text-accent" />
                <h2 className="text-lg font-semibold">
                  Create Your Decentralized ID (DID)
                </h2>
              </div>
              <p className="text-sm text-slate-300">
                We&apos;ll generate a DID keypair and store it locally so only you can access your credentials.
              </p>
              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full bg-[#1D546C] hover:bg-[#1A3D64] text-white"
              >
                {loading ? "Generating..." : "Generate DID"}
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-3 text-xs font-mono">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase text-slate-400">DID</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-slate-200"
                      onClick={() => copyToClipboard(did, "DID")}
                    >
                      <Copy className="h-3 w-3 mr-1" /> Copy
                    </Button>
                  </div>
                  <div className="p-2 bg-[#1A3D64] rounded break-all">
                    {did}
                  </div>
                </div>

                {publicKey && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] uppercase text-slate-400">Public Key</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs text-slate-200"
                        onClick={() => copyToClipboard(publicKey, "Public Key")}
                      >
                        <Copy className="h-3 w-3 mr-1" /> Copy
                      </Button>
                    </div>
                    <div className="p-2 bg-[#1A3D64] rounded break-all">
                      {publicKey}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-100">
                      Register DID with backend
                    </p>
                    <p className="text-xs text-slate-300">
                      Required to issue and verify credentials.
                    </p>
                  </div>
                  {isRegistered && (
                    <div className="flex items-center gap-1 text-emerald-400 text-xs">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Registered</span>
                    </div>
                  )}
                </div>
                {!isRegistered && (
                  <Button
                    onClick={handleRegister}
                    disabled={registering}
                    className="w-full bg-[#1D546C] hover:bg-[#1A3D64] text-white"
                  >
                    {registering ? "Registering..." : "Register DID"}
                  </Button>
                )}
              </div>

              <Button
                onClick={handleContinue}
                disabled={!did || !publicKey}
                className="w-full bg-slate-100 text-[#0C2B4E] hover:bg-white"
              >
                Continue to Dashboard
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Identity;
