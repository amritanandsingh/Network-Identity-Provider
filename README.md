# Network Identity Provider

A backend service that provides network-based identity verification and policy enforcement for applications. This service integrates with Nokia's Network-as-Code API to validate user transactions and control access to applications based on network intelligence, location, and device status.

## Overview

The Network Identity Provider is an Express.js-based API service that acts as a middleware layer for validating user transactions and controlling application access. It leverages real-time network data from Nokia's Network-as-Code platform to make intelligent decisions about:

- **Transaction Validation**: Validates transactions based on roaming status, SIM swap history, and device swap history
- **Access Control**: Controls access to streaming applications based on user location and allowed countries
- **Policy Enforcement**: Enforces application-specific policies stored in DynamoDB

## Demo Video

Watch the demo video to see the Network Identity Provider in action:

<video width="100%" controls>
  <source src="N_IDPs.mp4" type="video/mp4">
  Your browser does not support the video tag. You can download the video [here](N_IDPs.mp4).
</video>

**Alternative**: If the video doesn't play above, you can [download and view it directly](N_IDPs.mp4).

## Features

### 🔐 User Management

- Store and retrieve user data from DynamoDB
- Manage user balances and account information
- Track user phone numbers and profile data

### 📋 Policy Management

- Store application-specific policies in DynamoDB
- Configure roaming policies (allowed countries, roaming status)
- Set SIM swap policies with cooldown periods
- Define device swap policies with cooldown periods
- Specify allowed countries for application access

### 💳 Transaction Validation

Validates transactions by checking multiple security policies:

- **Roaming Status**: Verifies if user's current roaming status matches policy requirements
- **Country Validation**: Ensures user is in an allowed country/country code
- **SIM Swap Detection**: Checks if SIM has been swapped and validates cooldown period
- **Device Swap Detection**: Checks if device has been swapped and validates cooldown period
- **Balance Management**: Updates user balance after successful transaction validation

### 📱 Streaming App Access Control

- Determines user's location using Nokia Network API
- Converts location (lat/long) to country using reverse geocoding
- Validates access based on allowed countries in application policy

### 🌐 Network Intelligence Integration

Integrates with Nokia's Network-as-Code API to retrieve:

- Real-time roaming status
- SIM swap detection and history
- Device swap detection and history
- Device location (latitude/longitude)

## API Endpoints

### `GET /api/users/:id`

Retrieves user data by user ID.

**Response:**

```json
{
  "userId": "1",
  "username": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "amount": 1000,
  "status": "ACTIVE"
}
```

### `GET /api/policies/:appName`

Retrieves policy configuration for a specific application.

**Response:**

```json
{
  "appName": "app-001",
  "policy": {
    "roamingPolicy": {
      "isRoamingAllowed": true,
      "countryCode": ["+1", "+91"],
      "countryName": ["US", "India"]
    },
    "simSwappedPolicy": {
      "simSwappedAllowed": true,
      "simSwappedCoolDownInHours": 24
    },
    "devicePolicy": {
      "isDeviceSwappedAllowed": true,
      "deviceSwappedCoolDownInHours": 100
    },
    "allowedCountries": ["US", "India", "DE"]
  }
}
```

### `POST /api/transaction`

Validates and processes a transaction.

**Request Body:**

```json
{
  "appName": "app-001",
  "userId": "1",
  "amount": 100
}
```

**Response:**

```json
{
  "message": "Transaction successful"
}
```

### `POST /api/streamingApp`

Checks if a user is allowed to access a streaming application based on their location.

**Request Body:**

```json
{
  "appName": "app-002",
  "userId": "1"
}
```

**Response:**

```json
{
  "message": "Streaming app allowed"
}
```

## Technology Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: AWS DynamoDB
- **External APIs**:
  - Nokia Network-as-Code API (via RapidAPI)
  - BigDataCloud Reverse Geocoding API
- **Dependencies**:
  - `@aws-sdk/client-dynamodb` & `@aws-sdk/lib-dynamodb` - AWS DynamoDB client
  - `express` - Web framework
  - `cors` - Cross-origin resource sharing
  - `axios` - HTTP client
  - `dotenv` - Environment variable management

## Setup & Installation

### Prerequisites

- Node.js (v16 or higher)
- AWS Account with DynamoDB access
- RapidAPI account with Nokia Network-as-Code API access

### Environment Variables

Create a `.env` file in the root directory:

```env
# AWS Configuration
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# DynamoDB Table Names
USER_TABLE_NAME=your_user_table_name
APP_TABLE_NAME=your_app_table_name

# RapidAPI Configuration
RAPIDAPI_KEY=your_rapidapi_key

# Server Configuration
PORT=3001
```

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd Network-Identity-Provider
```

2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm start
```

The server will start on `http://localhost:3001` (or the port specified in your `.env` file).

## Project Structure

```
Network-Identity-Provider/
├── server.mjs                 # Main Express server and API routes
├── dynamoDbMethods.mjs        # DynamoDB operations (getUser, getPolicyStore)
├── validateTheTransaction.mjs # Transaction validation logic
├── streamingApp.mjs           # Streaming app access control
├── nokiaUtility.mjs           # Nokia Network API integration
├── saveUserData.mjs           # User data management utilities
├── policyStore.mjs            # Policy management utilities
└── package.json               # Project dependencies
```

## How It Works

### Transaction Validation Flow

1. **Policy Retrieval**: Fetches application policy from DynamoDB
2. **User Data Retrieval**: Fetches user data from DynamoDB
3. **Network Checks**:
   - Checks roaming status via Nokia API
   - Validates country code and country name
   - Checks SIM swap status and cooldown period
   - Checks device swap status and cooldown period
4. **Balance Validation**: Verifies user has sufficient balance
5. **Transaction Processing**: Updates user balance if all validations pass

### Streaming App Access Flow

1. **User & Policy Retrieval**: Fetches user and application policy data
2. **Location Retrieval**: Gets device location (lat/long) from Nokia API
3. **Country Resolution**: Converts location to country using reverse geocoding
4. **Access Validation**: Checks if user's country is in the allowed countries list

## Error Handling

All endpoints include comprehensive error handling:

- Returns appropriate HTTP status codes (404, 400, 500)
- Provides descriptive error messages
- Logs errors to console for debugging

## License

ISC

## Author

amritnandsingh999@gmail.com
