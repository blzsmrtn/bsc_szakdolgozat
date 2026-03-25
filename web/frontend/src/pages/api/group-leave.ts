import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const url = `http://localhost:3000/group/leave`;
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    };
    const response = await fetch(url, options);

    if (response.status === 204) {
      return res.status(204).end();
    } else if (response.status === 202) {
      const data = await response.json();
      return res.status(202).json({ error: data.error || "Request failed" });
    } else {
      return res.status(response.status).json({ error: "Request failed" });
    }
  } catch (error) {
    console.error("Error in group leave API:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
