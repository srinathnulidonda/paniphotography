// scripts/verify-sa.mjs
import { createSign } from "node:crypto";

const SITE = "https://paniphotography.vercel.app/";
const { GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY } = process.env;

if (!GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) throw new Error("GOOGLE_CLIENT_EMAIL or GOOGLE_PRIVATE_KEY is missing.");

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

async function call(url, options) {
    const response = await fetch(url, options);
    const text = await response.text();
    if (!response.ok) throw new Error(`${response.status} ${text}`);
    return text ? JSON.parse(text) : {};
}

const now = Math.floor(Date.now() / 1000);
const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: GOOGLE_CLIENT_EMAIL,
    scope: "https://www.googleapis.com/auth/siteverification https://www.googleapis.com/auth/webmasters",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
})}`;
const signature = createSign("RSA-SHA256")
    .update(unsigned)
    .sign(GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"), "base64url");

const { access_token } = await call("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${unsigned}.${signature}`,
    }),
});

const headers = { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" };
const site = { identifier: SITE, type: "SITE" };
const api = "https://www.googleapis.com/siteVerification/v1";

console.log(`Service account: ${GOOGLE_CLIENT_EMAIL}`);

if (process.argv[2] === "verify") {
    await call(`${api}/webResource?verificationMethod=META`, { method: "POST", headers, body: JSON.stringify({ site }) });
    await call(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}`, { method: "PUT", headers });
    console.log("Done. The service account can now read this site.");
} else {
    const { token } = await call(`${api}/token`, { method: "POST", headers, body: JSON.stringify({ site, verificationMethod: "META" }) });
    console.log(token);
}