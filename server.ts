import express from "express";
import path from "path";
import Razorpay from "razorpay";
import shortid from "shortid";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Razorpay instance
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
  });

  // API route to create Razorpay order
  app.post("/api/create-order", async (req, res) => {
    const { amount, currency = "INR" } = req.body;

    const options = {
      amount: amount * 100, // amount in smallest currency unit (paise)
      currency,
      receipt: shortid.generate(),
    };

    try {
      const response = await razorpay.orders.create(options);
      res.json({
        id: response.id,
        currency: response.currency,
        amount: response.amount,
      });
    } catch (error) {
      console.error("Razorpay Order Error:", error);
      res.status(500).json({ error: "Failed to create Razorpay order" });
    }
  });

  // Serve static files
  app.get("/style.css", (req, res) => res.sendFile(path.join(process.cwd(), "style.css")));
  app.get("/script.js", (req, res) => res.sendFile(path.join(process.cwd(), "script.js")));
  
  app.get("*", (req, res) => {
    let html = fs.readFileSync(path.join(process.cwd(), "index.html"), 'utf8');
    // Inject Razorpay Key ID into the script
    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
    html = html.replace('</body>', `<script>window.RAZORPAY_KEY_ID = "${keyId}";</script></body>`);
    res.send(html);
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
