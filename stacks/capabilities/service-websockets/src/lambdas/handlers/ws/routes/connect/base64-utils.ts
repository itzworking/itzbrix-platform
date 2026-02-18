export const base64urlDecode = (str: string): Buffer => {
  return Buffer.from(
    str.replace(/-/g, "+").replace(/_/g, "/") +
      "==".slice(0, (4 - (str.length % 4)) % 4),
    "base64",
  );
};

export const base64urlEscape = (str: string): string => {
  return str.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
};
