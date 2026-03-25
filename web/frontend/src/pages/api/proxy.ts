import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== "GET") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const { f, m, k } = req.query;

    if (!f || !m || !k) {
      console.error("Missing query parameters:", { f, m, k });
      return res.status(400).json({ error: "Missing query parameters" });
    }

    const url = `https://tanrend.elte.hu/tanrendnavigation.php?f=${f}&m=${m}&k=${encodeURIComponent(k as string)}`;

    const response = await fetch(url);

    if (!response.ok) {
      console.error("Error:", response.status, response.statusText);
      return res.status(response.status).json({ error: "Failed to fetch data" });
    }

    const data = await response.text();
    const hasBody = data.indexOf("<tbody><tr>");
    if (hasBody === -1) {
      return res.status(500).json({ error: "Invalid response format" });
    }
    res.status(200).send(data);
  } catch (error) {
    console.error("Proxy error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
