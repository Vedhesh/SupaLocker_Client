const BASE_URL = "https://supaloker-server.onrender.com";

function authHeaders() {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface DIDGenerateResponse {
  did: string;
  publicKeyEd25519: string;
}

export interface DIDRegisterResponse {
  ok: boolean;
}

export interface UploadResponse {
  cid: string;
  originalCid?: string;
  vc: any;
  docType: string;
  safeFields: string[];
}

export interface Credential {
  cid: string;
  originalCid?: string;
  docType: string;
  createdAt: string;
  vc: any;
  ownerDID: string;
  safeFields: string[];
}

export interface ShareResponse {
  derivedVC: any;
  claims: Record<string, any>;
}

export interface VerifyResponse {
  valid: boolean;
  decoded: any;
}

export interface RevokeResponse {
  status: string;
  cid: string;
}

export const api = {
  async generateDID(): Promise<DIDGenerateResponse> {
    const response = await fetch(`${BASE_URL}/did/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
    });
    if (!response.ok) throw new Error("Failed to generate DID");
    return response.json();
  },

  async registerDID(did: string, publicKey: string): Promise<DIDRegisterResponse> {
    const response = await fetch(`${BASE_URL}/did/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ did, publicKeyEd25519: publicKey }),
    });
    if (!response.ok) throw new Error("Failed to register DID");
    return response.json();
  },

  async uploadDocument(file: File, ownerDID: string): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("ownerDID", ownerDID);

    const response = await fetch(`${BASE_URL}/upload`, {
      method: "POST",
      headers: { ...authHeaders() },
      body: formData,
    });
    if (!response.ok) throw new Error("Failed to upload document");
    return response.json();
  },

  async getCredentials(did: string): Promise<Credential[]> {
    const response = await fetch(`${BASE_URL}/credentials/${did}`, {
      headers: { ...authHeaders() },
    });
    if (!response.ok) throw new Error("Failed to fetch credentials");
    return response.json();
  },

  async getCredential(cid: string): Promise<Credential> {
    const response = await fetch(`${BASE_URL}/credential/${cid}`, {
      headers: { ...authHeaders() },
    });
    if (!response.ok) throw new Error("Failed to fetch credential");
    return response.json();
  },

  async shareCredential(
    cid: string,
    ownerDID: string,
    selectedFields: string[]
  ): Promise<ShareResponse> {
    const response = await fetch(`${BASE_URL}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ cid, ownerDID, selectedFields }),
    });
    if (!response.ok) throw new Error("Failed to share credential");
    return response.json();
  },

  async verifyVC(vc: any, cid: string): Promise<VerifyResponse> {
    const response = await fetch(`${BASE_URL}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ vc, cid }),
    });
    if (!response.ok) throw new Error("Failed to verify credential");
    return response.json();
  },

  async revokeCredential(cid: string): Promise<RevokeResponse> {
    const response = await fetch(`${BASE_URL}/credential/${cid}/revoke`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
    });
    if (!response.ok) throw new Error("Failed to revoke credential");
    return response.json();
  },
};
