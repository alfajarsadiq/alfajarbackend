import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import os from 'os'; // Import the 'os' module
import { sendMail } from "./email.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ success: false, message: "All fields are required." });
  }

  try {
    await sendMail(name, email, subject, message);
    res.status(200).json({ success: true, message: "Message sent successfully!" });
  } catch (error) {
    console.error("Email error:", error);
    res.status(500).json({ success: false, message: "Failed to send message." });
  }
});

// FIX: Parse the PORT environment variable to ensure it's a number
const PORT = parseInt(process.env.PORT || '5000', 10);

// Function to get local network IP address
const getNetworkIp = () => {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]!) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
};

const networkIp = getNetworkIp();

// Listen on 0.0.0.0 to accept connections from the network
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Backend running on:`);
  console.log(`   - Local:   http://localhost:${PORT}`);
  console.log(`   - Network: http://${networkIp}:${PORT}`);
});