import express from "express";
import cors from "cors";
import getUserData from "./saveUserData.mjs";
import getPolicyStore from "./policyStore.mjs";
import transaction from "./validateTheTransaction.mjs";

const app = express();
app.use(cors()); // allow frontend requests
app.use(express.json());

// --- GET /api/users/:id ---
app.get("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const userData = await getUserData(id);
    if (!userData) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(userData);
  } catch (err) {
    console.error("❌ Error fetching user:", err);
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

// --- GET /api/policies/:appName ---
app.get("/api/policies/:appName", async (req, res) => {
  const { appName } = req.params;
  try {
    const policyData = await getPolicyStore(appName);
    if (!policyData) {
      return res.status(404).json({ error: "Policy not found" });
    }
    res.json(policyData);
  } catch (err) {
    console.error("❌ Error fetching policy:", err);
    res.status(500).json({ error: "Failed to fetch policy data" });
  }
});

// --- POST /api/transaction ---
app.post("/api/transaction", async (req, res) => {
  const { appName, userId, amount } = req.body;
  try {
    const transactionResult = await transaction(appName, userId, amount);
    if (transactionResult.status === 200) {
      res.status(200).json({ message: "Transaction successful" });
    } else {
      res.status(400).json({ error: "Transaction failed" });
    }
  } catch (err) {
    console.error("❌ Error validating transaction:", err);
    res.status(500).json({ error: "Failed to validate transaction" });
  }
});
// --- Start server ---
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
