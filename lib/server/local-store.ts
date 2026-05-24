import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import type { ChallengeDataSource } from "@/lib/server/data-source";
import type {
  Participant,
  PersistedParticipantInput,
  PersistedWeighInInput,
  WeighIn,
} from "@/lib/types";

interface LocalDatabase {
  participants: Participant[];
  weighIns: WeighIn[];
}

const dataDirectory = path.join(process.cwd(), "data");
const databaseFile = path.join(dataDirectory, "local-db.json");
const uploadsDirectory = path.join(process.cwd(), "public", "uploads");

let writeQueue: Promise<void> = Promise.resolve();

function getEmptyDatabase(): LocalDatabase {
  return {
    participants: [],
    weighIns: [],
  };
}

async function ensureDatabaseFile(): Promise<void> {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(databaseFile);
  } catch {
    await fs.writeFile(databaseFile, JSON.stringify(getEmptyDatabase(), null, 2), "utf8");
  }
}

async function readDatabase(): Promise<LocalDatabase> {
  await ensureDatabaseFile();
  const raw = await fs.readFile(databaseFile, "utf8");

  return JSON.parse(raw) as LocalDatabase;
}

async function queueWrite(database: LocalDatabase): Promise<void> {
  writeQueue = writeQueue.then(() =>
    fs.writeFile(databaseFile, JSON.stringify(database, null, 2), "utf8"),
  );

  return writeQueue;
}

function getFileExtension(file: File): string {
  const mimeExtension = file.type.split("/")[1];

  if (mimeExtension) {
    return mimeExtension.replace("jpeg", "jpg");
  }

  return "png";
}

export class LocalChallengeStore implements ChallengeDataSource {
  async getParticipants(): Promise<Participant[]> {
    const database = await readDatabase();

    return database.participants;
  }

  async getParticipant(id: string): Promise<Participant | null> {
    const database = await readDatabase();

    return database.participants.find((participant) => participant.id === id) ?? null;
  }

  async getWeighIns(): Promise<WeighIn[]> {
    const database = await readDatabase();

    return database.weighIns;
  }

  async createParticipant(input: PersistedParticipantInput): Promise<Participant> {
    const database = await readDatabase();
    const participant: Participant = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...input,
    };

    database.participants.push(participant);
    await queueWrite(database);

    return participant;
  }

  async upsertWeighIn(input: PersistedWeighInInput): Promise<WeighIn> {
    const database = await readDatabase();
    const now = new Date().toISOString();
    const existing = database.weighIns.find(
      (weighIn) =>
        weighIn.participantId === input.participantId && weighIn.weekKey === input.weekKey,
    );

    if (existing) {
      existing.weight = input.weight;
      existing.proofImagePath = input.proofImagePath;
      existing.updatedAt = now;
      await queueWrite(database);

      return existing;
    }

    const weighIn: WeighIn = {
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...input,
    };

    database.weighIns.push(weighIn);
    await queueWrite(database);

    return weighIn;
  }

  async storeProofImage(file: File, participantId: string, weekKey: string): Promise<string> {
    const participantDirectory = path.join(uploadsDirectory, participantId);
    await fs.mkdir(participantDirectory, { recursive: true });

    const fileName = `${weekKey}-${Date.now()}.${getFileExtension(file)}`;
    const outputPath = path.join(participantDirectory, fileName);
    const buffer = Buffer.from(await file.arrayBuffer());

    await fs.writeFile(outputPath, buffer);

    return `/uploads/${participantId}/${fileName}`;
  }
}
