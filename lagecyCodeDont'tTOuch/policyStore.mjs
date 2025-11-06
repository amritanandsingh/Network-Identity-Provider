import "dotenv/config";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "ap-south-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    // sessionToken: process.env.AWS_SESSION_TOKEN, // if using temp creds
  },
});
const ddb = DynamoDBDocumentClient.from(client);

/*
try {
  // CREATE (Put). Note: PutCommand returns {} unless there's an error.
  const putParams = {
    TableName: "policyStore",
    Item: {
      appName: "app-001", // must match your table's PK name/type
      appId: "123",
      appVersion: "1.0.0",
      policy: {
        roamingPolicy: {
          isRoamingAllowed: true,
          countryCode: ["+1", "+91", "262", "901"], // calling code; store 1 (number). If you meant "US", use "US".
          countryName: ["us", "india", "DE", "AC"], // fixed key name
        },
        simSwappedPolicy: {
          simSwappedAllowed: true,
          simSwappedCoolDownInHours: 0.1,
        },
        devicePolicy: {
          isDeviceSwappedAllowed: true,
          deviceSwappedCoolDownInHours: 100,
        },
      },
    },
    // optional: prevent accidental overwrite if the item already exists
    // ConditionExpression: "attribute_not_exists(appName)",
  };
  await ddb.send(new PutCommand(putParams));
  console.log("✅ Created item");

  // READ (Get)
  const getParams = {
    TableName: "policyStore",
    Key: { appName: "app-001" }, // must match your table's key schema
  };
  const getRes = await ddb.send(new GetCommand(getParams));
  if (getRes.Item) {
    console.log("✅ Fetched:", JSON.stringify(getRes.Item, null, 2));
  } else {
    console.log("⚠️ No item found with that key");
  }

} catch (err) {
  console.error("❌ Error:", err);
}
*/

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

// const policyStore = await getPolicyStore("app-001");
// console.log("✅ Policy Store:", JSON.stringify(policyStore, null, 2));

export default getPolicyStore;
