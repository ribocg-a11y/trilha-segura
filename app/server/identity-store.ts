import { createHash, randomUUID } from "crypto";
import { eq, sql } from "drizzle-orm";
import { pilotIdentities, pilotIdentityDevices } from "../drizzle/schema";
import { getDb } from "./db";

export type PilotIdentity = {
  id: string;
  name: string;
  registration: string;
  company: string;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizeName(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function normalizeRegistration(value: string) {
  return value.replace(/\s+/g, "").trim().toUpperCase();
}

export function normalizeCompany(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function parseIdentityInput(input: unknown): { name: string; registration: string; company: string; deviceToken: string } | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.name !== "string" || typeof value.registration !== "string" || typeof value.company !== "string" || typeof value.deviceToken !== "string") return null;
  const name = normalizeName(value.name);
  const registration = normalizeRegistration(value.registration);
  const company = normalizeCompany(value.company);
  const deviceToken = value.deviceToken.trim();
  if (name.length < 3 || name.length > 120) return null;
  if (!/^[\p{L}][\p{L}\s'.-]*$/u.test(name)) return null;
  if (!/^[A-Z0-9-]{2,32}$/.test(registration)) return null;
  if (company.length < 2 || company.length > 120) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N}\s.&'/-]*$/u.test(company)) return null;
  if (!/^[0-9a-f-]{36}$/i.test(deviceToken)) return null;
  return { name, registration, company, deviceToken };
}

export function parseDeviceToken(input: unknown): string | null {
  if (!input || typeof input !== "object") return null;
  const token = (input as Record<string, unknown>).deviceToken;
  if (typeof token !== "string" || !/^[0-9a-f-]{36}$/i.test(token.trim())) return null;
  return token.trim();
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível.");
  return db;
}

export async function ensureIdentityTables() {
  const db = await getDb();
  if (!db) return;
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS pilot_identities (
      id VARCHAR(36) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      registration VARCHAR(64) NOT NULL UNIQUE,
      company VARCHAR(255) NOT NULL DEFAULT '',
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      lastSeenAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS pilot_identity_devices (
      id VARCHAR(36) PRIMARY KEY,
      identityId VARCHAR(36) NOT NULL,
      tokenHash VARCHAR(64) NOT NULL UNIQUE,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      lastSeenAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX pilot_identity_devices_identity (identityId)
    )
  `);
  await db.execute(sql`
    ALTER TABLE pilot_identities
      ADD COLUMN IF NOT EXISTS company VARCHAR(255) NOT NULL DEFAULT ''
  `);
}

async function touchDevice(identityId: string, tokenHash: string) {
  const db = await requireDb();
  const now = new Date();
  await db.update(pilotIdentityDevices).set({ lastSeenAt: now }).where(eq(pilotIdentityDevices.tokenHash, tokenHash));
  await db.update(pilotIdentities).set({ lastSeenAt: now }).where(eq(pilotIdentities.id, identityId));
}

export async function registerIdentity(input: { name: string; registration: string; company: string; deviceToken: string }): Promise<PilotIdentity> {
  const db = await requireDb();
  const tokenHash = hashToken(input.deviceToken);
  const existingDevice = await db.select().from(pilotIdentityDevices).where(eq(pilotIdentityDevices.tokenHash, tokenHash)).limit(1);
  if (existingDevice[0]) {
    const current = await db.select().from(pilotIdentities).where(eq(pilotIdentities.id, existingDevice[0].identityId)).limit(1);
    if (current[0]) {
      await db.update(pilotIdentities).set({
        name: input.name,
        registration: input.registration,
        company: input.company,
      }).where(eq(pilotIdentities.id, current[0].id));
      await touchDevice(current[0].id, tokenHash);
      return { id: current[0].id, name: input.name, registration: input.registration, company: input.company };
    }
  }

  const existing = await db.select().from(pilotIdentities).where(eq(pilotIdentities.registration, input.registration)).limit(1);
  let identity = existing[0];
  if (identity) {
    if (normalizeName(identity.name).toLocaleLowerCase("pt-BR") !== input.name.toLocaleLowerCase("pt-BR")) {
      const error = new Error("Esta matrícula já foi informada com outro nome.");
      (error as Error & { status: number }).status = 409;
      throw error;
    }
    await db.update(pilotIdentities).set({ company: input.company }).where(eq(pilotIdentities.id, identity.id));
    identity = { ...identity, company: input.company };
  } else {
    const id = randomUUID();
    await db.insert(pilotIdentities).values({
      id,
      name: input.name,
      registration: input.registration,
      company: input.company,
    });
    identity = { id, name: input.name, registration: input.registration, company: input.company, createdAt: new Date(), updatedAt: new Date(), lastSeenAt: new Date() };
  }

  await db.insert(pilotIdentityDevices).values({
    id: randomUUID(),
    identityId: identity.id,
    tokenHash,
  });
  await touchDevice(identity.id, tokenHash);
  return { id: identity.id, name: identity.name, registration: identity.registration, company: identity.company };
}

export async function readIdentityByDevice(deviceToken: string): Promise<PilotIdentity | null> {
  const db = await requireDb();
  const tokenHash = hashToken(deviceToken);
  const device = await db.select().from(pilotIdentityDevices).where(eq(pilotIdentityDevices.tokenHash, tokenHash)).limit(1);
  if (!device[0]) return null;
  const identity = await db.select().from(pilotIdentities).where(eq(pilotIdentities.id, device[0].identityId)).limit(1);
  if (!identity[0]) return null;
  await touchDevice(identity[0].id, tokenHash);
  return { id: identity[0].id, name: identity[0].name, registration: identity[0].registration, company: identity[0].company ?? "" };
}
