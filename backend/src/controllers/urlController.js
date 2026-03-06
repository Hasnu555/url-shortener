import { nanoid } from "nanoid";
import { pool } from "../config/db.js";

export const createShortUrl = async (req, res) => {
  try {
    const { url, expiresInHours } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const shortCode = nanoid(6);
    
    // Calculate expiration time if provided
    let expiresAt = null;
    if (expiresInHours && expiresInHours > 0) {
      expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + expiresInHours);
    }

    const result = await pool.query(
      "INSERT INTO urls (id, short_code, original_url, expires_at) VALUES (gen_random_uuid(), $1, $2, $3) RETURNING *",
      [shortCode, url, expiresAt]
    );

    res.json({
      shortUrl: `http://localhost:3000/${shortCode}`,
      data: result.rows[0]
    });
  } catch (error) {
    console.error("Error creating short URL:", error);
    res.status(500).json({ error: "Failed to create short URL" });
  }
};

export const getAllUrls = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM urls ORDER BY created_at DESC"
    );

    res.json({
      urls: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error("Error fetching URLs:", error);
    res.status(500).json({ error: "Failed to fetch URLs" });
  }
};
