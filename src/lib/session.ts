import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDB } from "./db";
import type { Role, User } from "./types";

export async function currentUser(): Promise<User | undefined> {
  const uid = (await cookies()).get("uid")?.value;
  if (!uid) return undefined;
  return readDB().users.find((u) => u.id === uid);
}

export async function requireUser(role?: Role): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect(user.role === "teacher" ? "/teacher" : "/student");
  return user;
}
