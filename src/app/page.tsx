import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  const db = await getDb();
  const userCount = await db.collection("users").countDocuments();
  redirect(userCount === 0 ? "/setup" : "/login");
}
