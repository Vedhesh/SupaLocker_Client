import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { JsonView } from "@/components/JsonView";
import { toast } from "@/hooks/use-toast";
import { api, Credential } from "@/lib/api";
import { Share2, ShieldCheck, Ban, Loader2 } from "lucide-react";

const CredentialDetail = () => {
  const { cid } = useParams<{ cid: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [credential, setCredential] = useState<Credential | null>(null);

  useEffect(() => {
    if (cid) {
      fetchCredential();
    }
  }, [cid]);

  const fetchCredential = async () => {
    if (!cid) return;
    
    setLoading(true);
    try {
      const data = await api.getCredential(cid);
      setCredential(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch credential details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <GradientBar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  if (!credential) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <GradientBar />
        <div className="container mx-auto px-4 py-12">
          <Card className="p-12 text-center">
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              Credential not found
            </h3>
            <Button onClick={() => navigate("/credentials")} className="mt-4">
              Back to Credentials
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <GradientBar />
      
      <main className="container mx-auto px-4 py-6 sm:py-12">
        <div className="max-w-4xl mx-auto">
          <PageHeader
            title="Credential Details"
            description={`Document type: ${credential.docType}`}
          />

          <div className="space-y-6">
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4 text-foreground">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <Button
                  onClick={() => navigate(`/share?cid=${cid}`)}
                  className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Fields
                </Button>
                <Button
                  onClick={() => navigate(`/verify?cid=${cid}`)}
                  className="bg-gradient-secondary hover:opacity-90 text-primary-foreground"
                >
                  <ShieldCheck className="h-4 w-4 mr-2" />
                  Verify VC
                </Button>
                <Button
                  onClick={() => navigate(`/revoke?cid=${cid}`)}
                  variant="destructive"
                >
                  <Ban className="h-4 w-4 mr-2" />
                  Revoke
                </Button>
              </div>
            </Card>

            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4 text-foreground">
                Credential Information
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground">
                    Content ID (CID)
                  </label>
                  <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                    {credential.cid}
                  </div>
                </div>
                {credential.originalCid && (
                  <div>
                    <label className="block text-sm font-medium mb-1 text-muted-foreground">
                      Original File
                    </label>
                    <Button
                      asChild
                      variant="outline"
                      className="w-full"
                    >
                      <a
                        href={`https://gateway.pinata.cloud/ipfs/${credential.originalCid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Download Original PDF
                      </a>
                    </Button>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground">
                    Owner DID
                  </label>
                  <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                    {credential.ownerDID}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground">
                    Created At
                  </label>
                  <div className="p-3 bg-muted rounded-lg text-sm">
                    {new Date(credential.createdAt).toLocaleString()}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-muted-foreground">
                    Safe Fields
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const raw = credential.safeFields as any;
                      const fields = Array.isArray(raw)
                        ? raw
                        : raw
                        ? Object.keys(raw)
                        : [];

                      return fields.map((field) => (
                        <span
                          key={field}
                          className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium"
                        >
                          {field}
                        </span>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </Card>

            <JsonView data={credential.vc} title="Verifiable Credential (Full)" />
          </div>
        </div>
      </main>
    </div>
  );
};

export default CredentialDetail;
