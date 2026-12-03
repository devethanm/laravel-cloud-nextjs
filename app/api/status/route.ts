import { connection } from "next/server";
import { collect } from "@/lib/status";

export async function GET() {
  await connection();
  return Response.json(await collect());
}
