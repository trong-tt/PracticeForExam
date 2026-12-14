
import argparse
import hashlib
import json
import re
import secrets
from pathlib import Path

parser = argparse.ArgumentParser()

parser.add_argument("id")
parser.add_argument("phone")
parser.add_argument("--code", type=str, default=None)
parser.add_argument("--disable", action="store_true")

args = parser.parse_args()

# Validate student ID
if (
    not re.fullmatch(r"[A-Za-z0-9_-]{1,50}", args.id)
    or args.id == "__login__"
):
    parser.error("Invalid student ID")

# Normalize phone number
phone = re.sub(r"[\s().-]", "", args.phone)
phone = re.sub(r"^(\+84|84)", "0", phone)

if not re.fullmatch(r"0\d{9}", phone):
    parser.error("Invalid phone number")

# Custom or random access code
code = (
    args.code.strip()
    if args.code is not None
    else secrets.token_urlsafe(18)
)

if len(code) < 8:
    parser.error("Access code must contain at least 8 characters")

# Generate hash
access_hash = hashlib.sha256(
    f"{phone}|{code}".encode("utf-8")
).hexdigest()

# Load users
file_path = (
    Path(__file__).resolve().parents[1]
    / "config/users.json"
)

users = json.loads(
    file_path.read_text(encoding="utf-8")
)

# Remove existing account with the same ID
users = [
    user for user in users
    if user["id"] != args.id
]

# Add or update account
users.append({
    "id": args.id,
    "active": not args.disable,
    "hash": access_hash
})

# Save configuration
file_path.write_text(
    json.dumps(users, indent=2) + "\n",
    encoding="utf-8"
)

print("------------------------------")
print("Student ID :", args.id)
print("Phone      :", phone)
print("Access code:", code)
print("Active     :", not args.disable)
print("------------------------------")
