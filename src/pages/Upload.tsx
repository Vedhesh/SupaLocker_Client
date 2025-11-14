import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { GradientBar } from "@/components/GradientBar";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { JsonView } from "@/components/JsonView";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { storage } from "@/lib/storage";
import { Upload as UploadIcon, FileText } from "lucide-react";

const Upload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [ownerDID, setOwnerDID] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const storedDid = storage.getDID();
    if (storedDid) setOwnerDID(storedDid);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "application/pdf") {
        toast({
          title: "Invalid file type",
          description: "Please select a PDF file",
          variant: "destructive",
        });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please select a PDF file to upload",
        variant: "destructive",
      });
      return;
    }

    if (!ownerDID) {
      toast({
        title: "DID required",
        description: "Please enter your DID or generate one in Identity page",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await api.uploadDocument(file, ownerDID);
      setResult(response);
      storage.setLastUsedCid(response.cid);
      toast({
        title: "Document uploaded",
        description: "Verifiable credential created successfully",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload document",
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
            title="Upload Document"
            description="Upload PDF documents to create verifiable credentials"
          />

          <div className="space-y-6">
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2 text-foreground">
                <UploadIcon className="h-5 w-5 text-accent flex-shrink-0" />
                Upload PDF
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    Owner DID
                  </label>
                  <Input
                    value={ownerDID}
                    readOnly
                    placeholder="Generate your DID from the Identity page first"
                    className="font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    Select PDF File
                  </label>
                  <Input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                  {file && (
                    <div className="mt-3 p-3 bg-muted rounded-lg flex items-center gap-3">
                      <FileText className="h-5 w-5 text-accent" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleUpload}
                  disabled={loading || !file || !ownerDID}
                  className="w-full bg-gradient-primary hover:opacity-90 text-primary-foreground"
                >
                  {loading ? "Uploading..." : "Upload Document"}
                </Button>
              </div>
            </Card>

            {result && (
              <Card className="p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-semibold mb-4 text-foreground">
                  Upload Result
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">
                      Content ID (CID)
                    </label>
                    <div className="p-3 bg-muted rounded-lg font-mono text-sm break-all">
                      {result.cid}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">
                      Document Type
                    </label>
                    <div className="p-3 bg-muted rounded-lg font-mono text-sm">
                      {result.docType}
                    </div>
                  </div>

                  {result.originalCid && (
                    <div>
                      <label className="block text-sm font-medium mb-2 text-muted-foreground">
                        Original File
                      </label>
                      <Button
                        asChild
                        variant="outline"
                        className="w-full"
                      >
                        <a
                          href={`https://gateway.pinata.cloud/ipfs/${result.originalCid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Download Original PDF
                        </a>
                      </Button>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium mb-2 text-muted-foreground">
                      Safe Fields
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(result.safeFields)
                        ? result.safeFields.map((field: string) => (
                            <span
                              key={field}
                              className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium"
                            >
                              {field}
                            </span>
                          ))
                        : Object.keys(result.safeFields || {}).map((field: string) => (
                            <span
                              key={field}
                              className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium"
                            >
                              {field}
                            </span>
                          ))}
                    </div>
                  </div>

                  <JsonView data={result.vc} title="Verifiable Credential" />
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Upload;
