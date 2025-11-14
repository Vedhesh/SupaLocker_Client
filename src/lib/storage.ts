export const storage = {
  setDID(did: string) {
    localStorage.setItem("did", did);
  },

  getDID(): string | null {
    return localStorage.getItem("did");
  },

  setPublicKey(publicKey: string) {
    localStorage.setItem("publicKey", publicKey);
  },

  getPublicKey(): string | null {
    return localStorage.getItem("publicKey");
  },

  setLastUsedCid(cid: string) {
    localStorage.setItem("lastUsedCid", cid);
  },

  getLastUsedCid(): string | null {
    return localStorage.getItem("lastUsedCid");
  },

  setUser(email: string) {
    localStorage.setItem("userEmail", email);
  },

  getUser(): string | null {
    return localStorage.getItem("userEmail");
  },

  clear() {
    localStorage.removeItem("did");
    localStorage.removeItem("publicKey");
    localStorage.removeItem("lastUsedCid");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("token");
  },
};
