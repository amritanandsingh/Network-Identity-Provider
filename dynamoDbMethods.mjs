import "dotenv/config";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    // sessionToken: process.env.AWS_SESSION_TOKEN, // if using temp creds
  },
});
const ddb = DynamoDBDocumentClient.from(client);

// get json of policyStore table
async function getPolicyStore(appName) {
  try {
    const getParams = {
      TableName: process.env.APP_TABLE_NAME,
      Key: { appName: appName }, // must match your table's key schema
    };

    const getRes = await ddb.send(new GetCommand(getParams));
    if (getRes.Item) {
      return getRes.Item;
    } else {
      throw new Error("No item found with that key");
    }
  } catch (error) {
    console.error("❌ Error:", error);
    throw new Error("Error:", error);
  }
}
// get user data
async function getUser(userId) {
  try {
    // READ (Get)
    const getParams = {
      TableName: process.env.USER_TABLE_NAME,
      Key: { userId: userId }, // must match your table's key schema
    };
    const getRes = await ddb.send(new GetCommand(getParams));
    if (getRes.Item) {
      return getRes.Item;
    } else {
      throw new Error("No item found with that key");
    }
  } catch (error) {
    console.error("❌ Error:", error);
    throw new Error("Error:", error);
  }
}

export { getPolicyStore, getUser };
