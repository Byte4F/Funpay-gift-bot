const crypto = require("crypto");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "" };

  const { hash, ...fields } = JSON.parse(event.body || "{}");
  const check = Object.keys(fields)
    .sort()
    .map((k) => `${k}=${fields[k]}`)
    .join("\n");

  const secret = crypto.createHash("sha256").update(process.env.BOT_TOKEN).digest();
  const sign = crypto.createHmac("sha256", secret).update(check).digest("hex");
  const fresh = Date.now() / 1000 - Number(fields.auth_date) < 86400;
  const ok = sign === hash && fresh;

  return { statusCode: ok ? 200 : 401, body: JSON.stringify({ ok }) };
};
