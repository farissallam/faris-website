// Vercel adapter (Web-standard handlers). Other hosts: call handleContact(request, env) from their function entry.
//   Cloudflare Pages: functions/api/contact.js -> export const onRequestPost = ({ request, env }) => handleContact(request, env);
//   Netlify:          export default (req) => handleContact(req, process.env);   (+ config.path = "/api/contact")
import { handleContact } from "../server/contact.mjs";

export const POST = (request) => handleContact(request, process.env);
export const GET = (request) => handleContact(request, process.env); // answers 405
