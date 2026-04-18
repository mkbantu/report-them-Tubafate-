/**
 * Run this script once to create the bamufate database.
 * Usage: node scripts/create-db.js
 *
 * Make sure you have set YOUR_PASSWORD in .env first.
 */

const { execSync } = require("child_process");

// Read .env manually
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "../.env");
const envContent = fs.readFileSync(envPath, "utf8");

const match = envContent.match(/DATABASE_URL="postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/([^?]+)/);

if (!match) {
  console.error("Could not parse DATABASE_URL from .env");
  process.exit(1);
}

const [, user, password, host, port, dbName] = match;

if (password === "YOUR_PASSWORD") {
  console.error("Please update YOUR_PASSWORD in .env with your actual PostgreSQL password first.");
  process.exit(1);
}

console.log(`Creating database '${dbName}' on ${host}:${port}...`);

// Use psql to create the database
try {
  const psqlPath = `"C:\\Program Files\\PostgreSQL\\18\\bin\\psql.exe"`;
  const cmd = `${psqlPath} -U ${user} -h ${host} -p ${port} -c "CREATE DATABASE ${dbName};" postgres`;

  process.env.PGPASSWORD = password;
  execSync(cmd, { stdio: "inherit", env: { ...process.env, PGPASSWORD: password } });
  console.log(`\nDatabase '${dbName}' created successfully!`);
  console.log(`\nNext step — run the migration:\n  npx prisma migrate dev --name init`);
} catch (err) {
  if (err.message && err.message.includes("already exists")) {
    console.log(`Database '${dbName}' already exists — that's fine, continuing.`);
  } else {
    console.error("Error creating database:", err.message);
    console.log("\nYou can also create it manually in pgAdmin:");
    console.log(`  1. Open pgAdmin`);
    console.log(`  2. Right-click 'Databases' → Create → Database`);
    console.log(`  3. Name it: ${dbName}`);
    console.log(`  4. Click Save`);
    console.log(`\nThen run: npx prisma migrate dev --name init`);
  }
}
