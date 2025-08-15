import * as dotenv from "dotenv";
import promptSync from "prompt-sync";
import DatabaseConnection from "../db";
dotenv.config();

const prompt = promptSync({ sigint: true });

const db = new DatabaseConnection();

console.log("Creating new admin user.");
const username = prompt("username:");
const password = prompt("password:");

db.admin.createAccount({ username, password });
