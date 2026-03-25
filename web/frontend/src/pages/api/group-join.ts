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

    const body = req.body;
    const url = `http://localhost:3000/group/join`;
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    };
    const response = await fetch(url, options);
    const data = await response.json();
    if (response.status !== 200 && response.status !== 201) {
      return res.status(response.status).json({ error: data.error || "Request failed" });
    }
    res.status(response.status).json(data);
  } catch (error) {
    console.error("Error in group join API:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}
