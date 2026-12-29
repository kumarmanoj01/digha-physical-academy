
import {
  randomBytes,
  scryptSync,
} from "node:crypto";

import {
  stdin,
  stdout,
} from "node:process";

if (!stdin.isTTY || !stdin.setRawMode) {
  console.error("Run this script directly in Windows CMD.");
  process.exit(1);
}

const salt = randomBytes(16);

let password = "";
let finished = false;

stdout.write("Enter admin password (input hidden): ");

stdin.setRawMode(true);
stdin.resume();

function cleanup() {
  if (finished) return;

  finished = true;
  stdin.setRawMode(false);
  stdin.pause();
  stdin.removeAllListeners("data");
}

stdin.on("data", (chunk) => {
  for (const byte of chunk) {
    if (byte === 3) {
      cleanup();
      password = "";
      stdout.write("\nCancelled.\n");
      process.exit(1);
    }

    if (byte === 13 || byte === 10) {
      continue;
    }

    if (byte === 8 || byte === 127) {
      password = password.slice(0, -1);
      continue;
    }

    if (byte >= 32 && byte <= 126) {
      password += String.fromCharCode(byte);
    }
  }

  if (chunk.includes(13) || chunk.includes(10)) {
    cleanup();

    if (password.length < 6 || password.length > 8) {
      password = "";
      stdout.write(
        "\nPassword must be between 6 and 8 characters. Run again.\n"
      );
      process.exit(1);
    }

    const hash = scryptSync(password, salt, 64);

    const result =
      `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;

    password = "";

    stdout.write("\n\nADMIN_PASSWORD_HASH:\n");
    stdout.write(`${result}\n`);
    stdout.write(
      "\nCopy this value directly into your local .env.local file.\n"
    );

    process.exit(0);
  }
});
