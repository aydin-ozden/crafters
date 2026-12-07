"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "./session";

export interface AuthActionState {
  error?: string;
}

const loginSchema = z.object({
  username: z.string().trim().min(1, "Kullanıcı adı gerekli."),
  password: z.string().min(1, "Şifre gerekli."),
});

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Kullanıcı adı en az 3 karakter olmalı.")
    .max(20, "Kullanıcı adı en fazla 20 karakter olmalı.")
    .regex(/^[a-z0-9_]+$/i, "Kullanıcı adı sadece harf, rakam ve alt çizgi içerebilir."),
  displayName: z.string().trim().min(2, "Görünen ad en az 2 karakter olmalı.").max(40),
  password: z.string().min(6, "Şifre en az 6 karakter olmalı."),
});

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Geçersiz giriş." };
  }

  const user = await prisma.user.findUnique({ where: { username: parsed.data.username } });
  if (!user) return { error: "Kullanıcı adı veya şifre hatalı." };

  const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!valid) return { error: "Kullanıcı adı veya şifre hatalı." };

  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect("/");
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Geçersiz giriş." };
  }

  const existing = await prisma.user.findUnique({ where: { username: parsed.data.username } });
  if (existing) return { error: "Bu kullanıcı adı zaten alınmış." };

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      username: parsed.data.username,
      displayName: parsed.data.displayName,
      passwordHash,
      avatarSeed: parsed.data.username,
    },
  });

  const session = await getSession();
  session.userId = user.id;
  await session.save();
  redirect("/");
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/giris");
}
