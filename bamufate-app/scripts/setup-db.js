#!/usr/bin/env node
/**
 * Bamufate — one-time local database setup
 * Run: node scripts/setup-db.js
 *
 * This script:
 *  1. Asks for your PostgreSQL password
 *  2. Updates .env with the real DATABASE_URL
 *  3. Creates the "bamufate" database if it doesn't exist
 *  4. Runs prisma migrate dev
 *  5. Creates your first admin account
 */

const readline = require("readline");
const { execSync } = require("child_process");
const fs   = require("fs");
const path = require("path");
const { Client } = require("pg");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(question, hidden = false) {
  return new Promise(resolve => {
    if (hidden && process.stdin.isTTY) {
      // Hide password input
      process.stdout.write(question);
      process.stdin.setRawMode(true);
      process.stdin.resume();
      let chars = "";
      process.stdin.on("data", function handler(buf) {
        const char = buf.toString();
        if (char === "\r" || char === "\n") {
          process.stdin.setRawMode(false);
          process.stdin.removeListener("data", handler);
          process.stdin.pause();
          process.stdout.write("\n");
          resolve(chars);
        } else if (char === "\u0003") {
          process.exit(1);
        } else if (char === "\u007f" || char === "\b") {
          if (chars.length > 0) {
            chars = chars.slice(0, -1);
            process.stdout.clearLine(0);
            process.stdout.cursorTo(0);
            process.stdout.write(question + "*".repeat(chars.length));
          }
        } else {
          chars += char;
          process.stdout.write("*");
        }
      });
    } else {
      rl.question(question, resolve);
    }
  });
}

function updateEnv(key, value) {
  let content = fs.readFileSync(ENV_PATH, "utf8");
  const regex = new RegExp(`^(${key}=).*$`, "m");
  if (regex.test(content)) {
    content = content.replace(regex, `$1"${value}"`);
  } else {
    content += `\n${key}="${value}"\n`;
  }
  fs.writeFileSync(ENV_PATH, content, "utf8");
}

async function main() {
  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║   🛡️  Bamufate — Database Setup           ║");
  console.log("╚══════════════════════════════════════════╝\n");

  // ── Step 1: PostgreSQL password ─────────────────────────────────────────────
  console.log("Step 1/5 — PostgreSQL connection\n");
  console.log("PostgreSQL is running on localhost:5432");
  console.log("(This is the password you set when you installed PostgreSQL)\n");

  const pgUser = await ask("PostgreSQL username [postgres]: ");
  const username = pgUser.trim() || "postgres";
  const pgPass = await ask("PostgreSQL password: ", true);

  if (!pgPass) {
    console.error("\n❌  Password cannot be empty.");
    process.exit(1);
  }

  // ── Step 2: Test connection ──────────────────────────────────────────────────
  console.log("\nStep 2/5 — Testing connection...");
  const adminClient = new Client({
    host: "localhost",
    port: 5432,
    user: username,
    password: pgPass,
    database: "postgres",   // connect to default db first
  });

  try {
    await adminClient.connect();
    console.log("✅  Connected to PostgreSQL successfully.\n");
  } catch (err) {
    console.error(`\n❌  Could not connect: ${err.message}`);
    console.error("    Check your password and make sure PostgreSQL is running.\n");
    await adminClient.end().catch(() => {});
    process.exit(1);
  }

  // ── Step 3: Create the database ─────────────────────────────────────────────
  console.log("Step 3/5 — Creating database 'bamufate'...");
  const dbCheck = await adminClient.query(
    "SELECT 1 FROM pg_database WHERE datname = 'bamufate'"
  );
  if (dbCheck.rowCount > 0) {
    console.log("   Database 'bamufate' already exists — skipping creation.");
  } else {
    await adminClient.query('CREATE DATABASE "bamufate"');
    console.log("✅  Database 'bamufate' created.");
  }
  await adminClient.end();

  // ── Step 4: Update .env ─────────────────────────────────────────────────────
  console.log("\nStep 4/5 — Updating .env with your credentials...");
  const dbUrl = `postgresql://${username}:${pgPass}@localhost:5432/bamufate?schema=public`;
  updateEnv("DATABASE_URL", dbUrl);

  // Generate a fresh NEXTAUTH_SECRET if still default
  const envContent = fs.readFileSync(ENV_PATH, "utf8");
  if (envContent.includes("7ffdbbf9d94a34818a1b442945a608e4d4a5cae09ef7da00882b0c7b59639561")) {
    const secret = crypto.randomBytes(32).toString("hex");
    updateEnv("NEXTAUTH_SECRET", secret);
    console.log("   Generated a fresh NEXTAUTH_SECRET.");
  }
  console.log("✅  .env updated.");

  // ── Step 5: Run prisma migrate dev ──────────────────────────────────────────
  console.log("\nStep 5/5 — Running database migrations...");
  try {
    execSync("npx prisma migrate dev --name init", {
      cwd: ROOT,
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: dbUrl },
    });
    console.log("\n✅  Database schema created.");
  } catch {
    console.error("\n❌  Migration failed. See the error above.");
    console.error("    If migration already ran, this is safe to ignore.\n");
  }

  // ── Step 6: Create admin account ────────────────────────────────────────────
  console.log("\n────────────────────────────────────────────");
  console.log("Creating your first admin account");
  console.log("────────────────────────────────────────────\n");

  const adminName  = await ask("Admin full name [Admin]: ");
  const adminEmail = await ask("Admin email: ");
  const adminPass  = await ask("Admin password (min 8 chars): ", true);

  if (!adminEmail.includes("@") || adminPass.length < 8) {
    console.error("\n❌  Invalid email or password too short. Run the script again to create the admin.");
    rl.close();
    process.exit(1);
  }

  const hash = bcrypt.hashSync(adminPass, 12);
  const id   = crypto.randomUUID();
  const name = adminName.trim() || "Admin";

  const bamufateClient = new Client({
    connectionString: dbUrl,
  });

  try {
    await bamufateClient.connect();

    // Check if user already exists
    const exists = await bamufateClient.query(
      "SELECT id FROM users WHERE email = $1",
      [adminEmail]
    );
    if (exists.rowCount > 0) {
      console.log("\n   User already exists — skipping creation.");
    } else {
      await bamufateClient.query(
        `INSERT INTO users (id, name, email, password_hash, role, created_at)
         VALUES ($1, $2, $3, $4, 'admin', NOW())`,
        [id, name, adminEmail, hash]
      );
      console.log(`\n✅  Admin account created: ${adminEmail}`);
    }
  } catch (err) {
    console.error(`\n❌  Could not create admin: ${err.message}`);
  } finally {
    await bamufateClient.end();
  }

  rl.close();

  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║   ✅  Setup complete!                     ║");
  console.log("╚══════════════════════════════════════════╝");
  console.log("\nStart the app:    npm run dev");
  console.log("Admin dashboard:  http://localhost:3000/admin");
  console.log(`Login with:       ${adminEmail}\n`);
}

main().catch(err => {
  console.error("\nUnexpected error:", err.message);
  process.exit(1);
});
