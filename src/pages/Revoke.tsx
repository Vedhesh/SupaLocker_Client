import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { storage } from "@/lib/storage";
import { Ban, AlertTriangle, CheckCircle2 } from "lucide-react";

const Revoke = () => {
  const [searchParams] = useSearchParams();
  const [cid, setCid] = useState(searchParams.get("cid") || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const lastCid = storage.getLastUsedCid();
    if (!cid && lastCid) setCid(lastCid);
  }, []);

  const handleRevoke = async () => {
    if (!cid) {
      toast({
        title: "CID required",
        description: "Please enter a credential CID",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await api.revokeCredential(cid);
      setResult(data);
      setShowConfirm(false);
      toast({
        title: "Credential revoked",
        description: "The credential has been successfully revoked",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to revoke credential",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <GradientBar />

      <main className="container mx-auto px-4 py-6 sm:py-12">
        <div className="max-w-3xl mx-auto">
          <PageHeader
            title="Revoke Credential"
            description="Revoke access to compromised or outdated credentials"
          />

          <div className="space-y-6">
            <Card className="p-4 sm:p-6 border-destructive/20">
              <div className="flex items-start gap-3 mb-4 p-3 bg-destructive/10 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-destructive mb-1">
                    Warning: Permanent Action
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Revoking a credential is irreversible. Once revoked, the credential
                    will no longer be valid and cannot be restored.
                  </p>
                </div>
              </div>

              <div className="space-y-4 mt-6">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    Credential CID
                  </label>
                  <Input
                    value={cid}
                    onChange={(e) => setCid(e.target.value)}
                    placeholder="Enter credential CID to revoke"
                    className="font-mono text-sm"
                  />
                </div>

                {!showConfirm ? (
                  <Button
                    onClick={() => setShowConfirm(true)}
                    disabled={!cid}
                    variant="destructive"
                    className="w-full"
                  >
                    <Ban className="h-4 w-4 mr-2" />
                    Revoke Credential
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-center text-foreground">
                      Are you sure you want to revoke this credential?
                    </p>
                    <div className="flex gap-3">
                      <Button
                        onClick={() => setShowConfirm(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleRevoke}
                        disabled={loading}
                        variant="destructive"
                        className="flex-1"
                      >
                        {loading ? "Revoking..." : "Confirm Revoke"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {result && (
              <Card className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" />
                  <h2 className="text-lg sm:text-xl font-semibold">
                    Revocation Successful
                  </h2>
                </div>

                <div className="space-y-3">
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-foreground">Status:</span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        {result.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-foreground">CID:</span>
                      <span className="font-mono text-sm text-muted-foreground">
                        {result.cid}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 bg-accent/10 rounded-lg text-sm text-muted-foreground">
                    This credential is now revoked and will fail any future
                    verification attempts.
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Revoke;
