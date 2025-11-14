import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { JsonView } from "@/components/JsonView";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { storage } from "@/lib/storage";
import { ShieldCheck, CheckCircle2, XCircle } from "lucide-react";

const Verify = () => {
  const [searchParams] = useSearchParams();
  const [cid, setCid] = useState(searchParams.get("cid") || "");
  const [vcInput, setVcInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const lastCid = storage.getLastUsedCid();
    if (!cid && lastCid) setCid(lastCid);
  }, []);

  const handleVerify = async () => {
    if (!vcInput || !cid) {
      toast({
        title: "Missing information",
        description: "Please provide both VC and CID",
        variant: "destructive",
      });
      return;
    }

    let parsedVC;
    try {
      parsedVC = JSON.parse(vcInput);
    } catch (error) {
      toast({
        title: "Invalid JSON",
        description: "Please enter valid JSON for the VC",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await api.verifyVC(parsedVC, cid);
      setResult(data);
      toast({
        title: data.valid ? "Verification successful" : "Verification failed",
        description: data.valid
          ? "The credential is valid"
          : "The credential could not be verified",
        variant: data.valid ? "default" : "destructive",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify credential",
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
            title="Verify Credential"
            description="Verify the authenticity of verifiable credentials"
          />

          <div className="space-y-6">
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <ShieldCheck className="h-5 w-5 text-accent flex-shrink-0" />
                Verification Details
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    Credential CID
                  </label>
                  <Input
                    value={cid}
                    onChange={(e) => setCid(e.target.value)}
                    placeholder="Enter credential CID"
                    className="font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    Verifiable Credential (JSON)
                  </label>
                  <Textarea
                    value={vcInput}
                    onChange={(e) => setVcInput(e.target.value)}
                    placeholder='Paste the VC JSON here...'
                    rows={10}
                    className="font-mono text-sm"
                  />
                </div>

                <Button
                  onClick={handleVerify}
                  disabled={loading || !vcInput || !cid}
                  className="w-full bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  {loading ? "Verifying..." : "Verify Credential"}
                </Button>
              </div>
            </Card>

            {result && (
              <Card className="p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-6">
                  {result.valid ? (
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                      <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" />
                      <h2 className="text-lg sm:text-xl font-semibold">
                        Verification Successful
                      </h2>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-destructive">
                      <XCircle className="h-5 w-5 sm:h-6 sm:w-6 flex-shrink-0" />
                      <h2 className="text-lg sm:text-xl font-semibold">
                        Verification Failed
                      </h2>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-foreground">Status:</span>
                      <span
                        className={`font-bold ${
                          result.valid
                            ? "text-green-600 dark:text-green-400"
                            : "text-destructive"
                        }`}
                      >
                        {result.valid ? "VALID" : "INVALID"}
                      </span>
                    </div>
                  </div>

                  <JsonView data={result.decoded} title="Decoded Payload" />
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Verify;
