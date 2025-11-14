import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { api, Credential } from "@/lib/api";
import { storage } from "@/lib/storage";
import { FileText, Calendar, ExternalLink } from "lucide-react";

const Credentials = () => {
  const [ownerDID, setOwnerDID] = useState("");
  const [loading, setLoading] = useState(false);
  const [credentials, setCredentials] = useState<Credential[]>([]);

  useEffect(() => {
    const storedDid = storage.getDID();
    if (storedDid) setOwnerDID(storedDid);
  }, []);

  const handleFetch = async () => {
    if (!ownerDID) {
      toast({
        title: "DID required",
        description: "Please enter your DID",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await api.getCredentials(ownerDID);
      setCredentials(data);
      toast({
        title: "Credentials loaded",
        description: `Found ${data.length} credential(s)`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch credentials",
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
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <PageHeader
            title="My Credentials"
            description="View and manage your verifiable credentials"
          />

          <Card className="p-4 sm:p-6 mb-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={ownerDID}
                onChange={(e) => setOwnerDID(e.target.value)}
                placeholder="Enter your DID"
                className="font-mono text-sm flex-1"
              />
              <Button
                onClick={handleFetch}
                disabled={loading}
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground whitespace-nowrap w-full sm:w-auto"
              >
                {loading ? "Loading..." : "Load Credentials"}
              </Button>
            </div>
          </Card>

          {credentials.length > 0 && (
            <div className="space-y-4">
              {credentials.map((credential) => (
                <Card
                  key={credential.cid}
                  className="p-4 sm:p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-gradient-primary rounded-lg flex-shrink-0">
                          <FileText className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base sm:text-lg font-semibold text-foreground truncate">
                            {credential.docType}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted-foreground font-mono truncate">
                            {credential.cid.substring(0, 20)}...
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {new Date(credential.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(() => {
                            const raw = credential.safeFields as any;
                            const fields = Array.isArray(raw)
                              ? raw
                              : raw
                              ? Object.keys(raw)
                              : [];

                            const visible = fields.slice(0, 3);
                            const remaining = fields.length - visible.length;

                            return (
                              <>
                                {visible.map((field) => (
                                  <span
                                    key={field}
                                    className="px-2 py-1 bg-muted rounded text-xs"
                                  >
                                    {field}
                                  </span>
                                ))}
                                {remaining > 0 && (
                                  <span className="px-2 py-1 bg-muted rounded text-xs">
                                    +{remaining} more
                                  </span>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-2">
                      <Link to={`/credential/${credential.cid}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="hover:bg-accent/10"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </Link>
                      {credential.originalCid && (
                        <a
                          href={`https://gateway.pinata.cloud/ipfs/${credential.originalCid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-accent underline whitespace-nowrap"
                        >
                          Download original
                        </a>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {credentials.length === 0 && !loading && ownerDID && (
            <Card className="p-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-foreground">
                No credentials found
              </h3>
              <p className="text-muted-foreground">
                Upload documents to create your first credential
              </p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default Credentials;
