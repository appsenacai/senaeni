import fetch from "node-fetch";

// Middleware para verificar Cloudflare Turnstile.
// - Acepta token en: body.captchaToken, query.captchaToken, header 'x-captcha-token' o 'captcha-token'
// - Usa `TURNSTILE_SECRET_KEY` o `CAPTCHA_SECRET` en .env
// - Si `CAPTCHA_DISABLED=true` se omite la verificación (útil en desarrollo)
export default async function verifyCaptcha(req, res, next) {
  try {
    // Allow bypass in development if explicitly set
    if (process.env.CAPTCHA_DISABLED === "true") {
      req.captcha = { bypassed: true };
      return next();
    }

    const token =
      req.body?.captchaToken ||
      req.query?.captchaToken ||
      req.get("x-captcha-token") ||
      req.get("captcha-token");
    if (!token) {
      return res.status(400).json({ mensaje: "Token de verificación requerido" });
    }

    const secret = process.env.TURNSTILE_SECRET_KEY || process.env.CAPTCHA_SECRET;
    if (!secret) {
      console.error("TURNSTILE_SECRET_KEY / CAPTCHA_SECRET no definido en variables de entorno");
      return res.status(500).json({ mensaje: "Servidor no configurado para validar Turnstile" });
    }

    const params = new URLSearchParams();
    params.append("secret", secret);
    params.append("response", token);
    if (req.ip) {
      params.append("remoteip", req.ip);
    }

    const resp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    if (!resp.ok) {
      console.error("turnstile siteverify request failed", resp.status, await resp.text());
      return res.status(502).json({ mensaje: "Error al validar verificación (proveedor)" });
    }

    const data = await resp.json();

    if (!data.success) {
      return res.status(403).json({
        mensaje: "Fallo validación de seguridad",
        detalle: data["error-codes"] || null,
      });
    }

    req.captcha = data;
    return next();
  } catch (error) {
    console.error("Error al verificar Turnstile:", error?.message || error);
    return res.status(500).json({ mensaje: "Error verificando Turnstile", error: error?.message || String(error) });
  }
}
