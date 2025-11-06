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

// this is for updating the user data

try {
  // CREATE (Put). Note: PutCommand returns {} unless there's an error.
  const putParams = {
    TableName: process.env.USER_TABLE_NAME,
    Item: {
      userId: "1",
      username: "john.doe",
      email: "john.doe@example.com",
      phoneNumber: "+14155552671",
      firstName: "John",
      lastName: "Doe",
      displayName: "John D.",
      status: "ACTIVE",
    },
    // optional: prevent accidental overwrite if the item already exists
    // ConditionExpression: "attribute_not_exists(appName)",
  };
  await ddb.send(new PutCommand(putParams));
  console.log("✅ Created item");

  // READ (Get)
  const getParams = {
    TableName: process.env.USER_TABLE_NAME,
    Key: { userId: "1" }, // must match your table's key schema
  };
  const getRes = await ddb.send(new GetCommand(getParams));
  if (getRes.Item) {
    console.log("✅ Fetched:", JSON.stringify(getRes.Item, null, 2));
  } else {
    console.log("⚠️ No item found with that key");
  }

  // // UPDATE (example)
  // await ddb.send(new UpdateCommand({
  //   TableName: "policyStore",
  //   Key: { appName: "app-001" },
  //   UpdateExpression: "SET policy.roamingPolicy.roaming = :r",
  //   ExpressionAttributeValues: { ":r": false },
  //   ReturnValues: "ALL_NEW",
  // }));
} catch (err) {
  console.error("❌ Error:", err);
}

// async function getUserData(userId) {
//   try {
//     // READ (Get)
//     const getParams = {
//       TableName: process.env.USER_TABLE_NAME,
//       Key: { userId: userId }, // must match your table's key schema
//     };
//     const getRes = await ddb.send(new GetCommand(getParams));
//     if (getRes.Item) {
//       return getRes.Item;
//     } else {
//       throw new Error("No item found with that key");
//     }
//   } catch (err) {
//     console.error("❌ Error:", err);
//     throw err;
//   }
// }

// export default getUserData;
