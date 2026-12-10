
const express = require("express");
const router = express.Router();

const { validateURL } = require("../utils/validator");
const { analyzeHeaders } = require("../services/headerAnalyzer");

const MAX_REDIRECTS = 5;

async function checkURL(url) {
  const validation = await validateURL(url);

  if (
    validation === false ||
    (validation && typeof validation === "object" &&
      validation.valid === false)
  ) {
    throw new Error(
      validation?.message || "This URL is not allowed."
    );
  }
}

router.post("/scan", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url || typeof url !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid website URL."
      });
    }

    let targetURL = new URL(url);

    if (!["http:", "https:"].includes(targetURL.protocol)) {
      return res.status(400).json({
        success: false,
        message: "Only HTTP and HTTPS URLs are allowed."
      });
    }

    await checkURL(targetURL.toString());

    let response;
    let redirectCount = 0;

    while (true) {
      response = await fetch(targetURL.toString(), {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
        headers: {
          "User-Agent": "SecureScan/1.0",
          "Accept": "text/html,application/xhtml+xml,*/*"
        }
      });

      // Check whether the website redirected the request.
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");

        await response.body?.cancel().catch(() => {});

        if (!location) {
          return res.status(422).json({
            success: false,
            message: "The website returned a redirect without a destination."
          });
        }

        if (redirectCount >= MAX_REDIRECTS) {
          return res.status(422).json({
            success: false,
            message: "Too many redirects. Try scanning the final destination URL."
          });
        }

        // Resolve relative redirect URLs.
        const nextURL = new URL(location, targetURL);

        if (!["http:", "https:"].includes(nextURL.protocol)) {
          return res.status(422).json({
            success: false,
            message: "Redirect to an unsupported URL protocol."
          });
        }

        // Validate every redirect destination.
        await checkURL(nextURL.toString());

        targetURL = nextURL;
        redirectCount++;

        continue;
      }

      break;
    }

    const headers = Object.fromEntries(response.headers.entries());

    // Analyze using the final destination's protocol.
    const analysis = analyzeHeaders(
      headers,
      targetURL.protocol === "https:"
    );

    await response.body?.cancel().catch(() => {});

    return res.json({
      success: true,
      url: targetURL.toString(),
      statusCode: response.status,
      score: analysis.score,
      rating: analysis.rating,
      checked: analysis.checked,
      present: analysis.present,
      findings: analysis.findings,
      headers: analysis.results
    });

  } catch (error) {
    console.error("[SecureScan] Scan failed:", error);
    console.error("Error message:", error.message);
    console.error("Error cause:", error.cause);
    console.error("Error code:", error.cause?.code);

    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      return res.status(504).json({
        success: false,
        message: "The website took too long to respond. Try again."
      });
    }

    return res.status(502).json({
      success: false,
      message: error.message || "Unable to fetch the website."
    });
  }
});

module.exports = router;
