import "dotenv/config";
import {
  getRoamingStatus,
  isSimSwapped,
  isDeviceSwapped,
  getDeviceSwapDate,
  getSimSwapDate,
} from "./nokiaUtility.mjs";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  PutCommand,
  GetCommand,
  UpdateCommand,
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
// validate the transaction
async function validateTheTransecion(appName, userId) {
  try {
    // fetch the data and validate the transaction
    const user = await getUser(userId);
    const policyStoreJson = await getPolicyStore(appName);
    //console.log("✅ Policy Store:", policyStoreJson);
    const policy = policyStoreJson?.policy || {};
    const roamingPolicy = policy?.roamingPolicy || {};
    const userRoamingStatus = await getRoamingStatus(user?.phoneNumber);
    if (userRoamingStatus?.roaming !== roamingPolicy?.isRoamingAllowed) {
      return false;
    }
    if (
      !roamingPolicy?.countryCode.includes(
        userRoamingStatus?.countryCode.toString()
      )
    ) {
      return false;
    }
    // userRoamingStatus?.countryName
    //isarray fix this
    if (userRoamingStatus?.countryName.length > 0) {
      const countryNameSet = new Set(userRoamingStatus?.countryName);
      let flag = false;
      countryNameSet.forEach((countryName) => {
        if (roamingPolicy?.countryName.includes(countryName)) {
          flag = true;
        }
      });
      if (flag === false) {
        return false;
      }
    }
    // validate the sim swapped policy
    const simSwappedPolicy = policy?.simSwappedPolicy || {};
    const userSimSwappedStatus = await isSimSwapped(user?.phoneNumber);
    if (userSimSwappedStatus !== simSwappedPolicy?.simSwappedAllowed) {
      return false;
    }
    const simSwapDate = await getSimSwapDate(user?.phoneNumber);
    if (
      parseInt(simSwapDate) <
      parseInt(simSwappedPolicy?.simSwappedCoolDownInHours)
    ) {
      return false;
    }
    // validate the device swapped policy
    const deviceSwappedPolicy = policy?.devicePolicy || {};
    const userDeviceSwappedStatus = await isDeviceSwapped(user?.phoneNumber);
    if (
      userDeviceSwappedStatus !== deviceSwappedPolicy?.isDeviceSwappedAllowed
    ) {
      return false;
    }
    const deviceSwapDate = await getDeviceSwapDate(user?.phoneNumber);
    if (
      parseInt(deviceSwapDate) <
      parseInt(deviceSwappedPolicy?.deviceSwappedCoolDownInHours)
    ) {
      return false;
    }
    return true;
  } catch (error) {
    console.error("❌ Error:", error);
    throw new Error("Error:", error);
  }
}

// const isValidateTheTransecion = await validateTheTransecion("app-001", "1");
// console.log("Validate The Transecion:", isValidateTheTransecion);

// update user data
async function updateUser(userId, amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new TypeError("amount must be a finite number");
  }

  const params = {
    TableName: process.env.USER_TABLE_NAME,
    Key: { userId }, // add your sort key here if the table has one
    UpdateExpression: "SET #amount = :amount",
    ExpressionAttributeNames: { "#amount": "amount" },
    ExpressionAttributeValues: { ":amount": amount },
    ConditionExpression: "attribute_exists(userId)", // ensure the item already exists
    ReturnValues: "UPDATED_NEW",
  };

  try {
    const out = await ddb.send(new UpdateCommand(params));
    return out.Attributes; // { amount: 123 }
  } catch (err) {
    console.error("❌ Error updating user amount:", err);
    // Node 16+: preserve original error as cause
    throw new Error("Failed to update user amount", { cause: err });
  }
}
// const user = await updateUser("1", 1000);
// console.log(user);

async function transaction(appName, userId, amount) {
  try {
    const isTransactionValid = await validateTheTransecion(appName, userId);
    if (isTransactionValid) {
      const user = await getUser(userId);
      if (user?.amount < amount) {
        return { status: 400, message: "Insufficient balance" };
      } else {
        user.amount -= amount;
        await updateUser(userId, user.amount);
      }
      return { status: 200, message: "Transaction successful" };
    } else {
      return { status: 400, message: "Transaction failed" };
    }
  } catch (err) {
    console.error("❌ Error:", err);
    throw new Error("Error:", err);
  }
}

// const transactionResult = await transaction("app-001", "1", 1);
// console.log(transactionResult);

export default transaction;
