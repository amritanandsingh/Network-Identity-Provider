import "dotenv/config";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";

// 1️⃣ Initialize DynamoDB client
const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    sessionToken: process.env.AWS_SESSION_TOKEN, // optional if using temp creds
  },
});

// 2️⃣ Create the DocumentClient wrapper
const ddb = DynamoDBDocumentClient.from(client);

// 4️⃣ Fetch the item
async function getItem(appId) {
  try {
    if (!appId) {
      throw new Error("App ID is required");
    }
    // 3️⃣ Define the key for your item
    const getParams = {
      TableName: process.env.APP_TABLE_NAME,
      Key: { appName: appId }, // must match your table key schema exactly
    };
    const result = await ddb.send(new GetCommand(getParams));
    return result.Item;
  } catch (err) {
    console.error("❌ Fetch error:", err);
    throw new Error("Fetch error:", err);
  }
}

const item = await getItem("123");
console.log("✅ Item fetched:", JSON.stringify(item, null, 2));
