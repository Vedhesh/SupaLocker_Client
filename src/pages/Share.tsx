import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { JsonView } from "@/components/JsonView";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { storage } from "@/lib/storage";
import { Share2 } from "lucide-react";

const Share = () => {
  const [searchParams] = useSearchParams();
  const [cid, setCid] = useState(searchParams.get("cid") || "");
  const [ownerDID, setOwnerDID] = useState("");
  const [loading, setLoading] = useState(false);
  const [credential, setCredential] = useState<any>(null);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const storedDid = storage.getDID();
    if (storedDid) setOwnerDID(storedDid);
    
    const lastCid = storage.getLastUsedCid();
    if (!cid && lastCid) setCid(lastCid);
  }, []);

  const handleFetchCredential = async () => {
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
      const data = await api.getCredential(cid);
      setCredential(data);
      setSelectedFields([]);
      toast({
        title: "Credential loaded",
        description: "Select fields to share",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch credential",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!cid || !ownerDID) {
      toast({
        title: "Missing information",
        description: "Please provide CID and owner DID",
        variant: "destructive",
      });
      return;
    }

    if (selectedFields.length === 0) {
      toast({
        title: "No fields selected",
        description: "Please select at least one field to share",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await api.shareCredential(cid, ownerDID, selectedFields);
      setResult(data);
      toast({
        title: "Credential shared",
        description: "Derived verifiable credential created",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share credential",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleField = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field)
        ? prev.filter((f) => f !== field)
        : [...prev, field]
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <GradientBar />
      
      <main className="container mx-auto px-4 py-6 sm:py-12">
        <div className="max-w-3xl mx-auto">
          <PageHeader
            title="Share Credential"
            description="Selectively share specific fields from your credentials"
          />

          <div className="space-y-6">
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <Share2 className="h-5 w-5 text-accent flex-shrink-0" />
                Select Credential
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
                    Owner DID
                  </label>
                  <Input
                    value={ownerDID}
                    onChange={(e) => setOwnerDID(e.target.value)}
                    placeholder="Enter your DID"
                    className="font-mono text-sm"
                  />
                </div>

                <Button
                  onClick={handleFetchCredential}
                  disabled={loading}
                  className="w-full bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  {loading ? "Loading..." : "Load Credential"}
                </Button>
              </div>
            </Card>

            {credential && (
              <Card className="p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 text-foreground">
                  Select Fields to Share
                </h2>
                
                <div className="space-y-3 mb-6">
                  {credential.safeFields.map((field: string) => (
                    <div
                      key={field}
                      className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Checkbox
                        id={field}
                        checked={selectedFields.includes(field)}
                        onCheckedChange={() => toggleField(field)}
                      />
                      <label
                        htmlFor={field}
                        className="flex-1 text-sm font-medium cursor-pointer"
                      >
                        {field}
                      </label>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={handleShare}
                  disabled={loading || selectedFields.length === 0}
                  className="w-full bg-gradient-secondary hover:opacity-90 text-primary-foreground"
                >
                  {loading ? "Sharing..." : `Share ${selectedFields.length} Field(s)`}
                </Button>
              </Card>
            )}

            {result && (
              <Card className="p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 text-foreground">
                  Share Result
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">
                      Shared Claims
                    </label>
                    <div className="p-4 bg-muted rounded-lg space-y-2">
                      {Object.entries(result.claims).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="font-medium text-foreground">{key}:</span>
                          <span className="text-muted-foreground">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <JsonView data={result.derivedVC} title="Derived Verifiable Credential" />
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Share;
