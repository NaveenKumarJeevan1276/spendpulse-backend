import { Collection, ObjectId } from "mongodb";
import { getDb } from "../config/db";
import { Currency, HttpError, WorkspaceDocument, WorkspaceMember } from "../types";

async function collection(): Promise<Collection<WorkspaceDocument>> {
  return (await getDb()).collection<WorkspaceDocument>("workspaces");
}

export async function findWorkspacesForUser(userId: string): Promise<WorkspaceDocument[]> {
  return (await collection()).find({ "members.userId": userId }).sort({ createdAt: 1 }).toArray();
}

export async function createWorkspace(
  name: string,
  currency: Currency,
  ownerId: string,
  email: string,
): Promise<WorkspaceDocument> {
  const workspace: WorkspaceDocument = {
    _id: new ObjectId(),
    name,
    currency,
    ownerId,
    members: [{ userId: ownerId, email, role: "admin" }],
    createdAt: new Date(),
  };
  await (await collection()).insertOne(workspace);
  return workspace;
}

export async function seedPersonalWorkspace(
  userId: string,
  email: string,
): Promise<WorkspaceDocument> {
  const existing = await (await collection()).findOne({ "members.userId": userId });
  if (existing) return existing;

  const workspace: WorkspaceDocument = {
    _id: new ObjectId(),
    name: "Personal",
    currency: "INR",
    ownerId: userId,
    members: [{ userId, email, role: "admin" }],
    createdAt: new Date(),
  };
  try {
    await (await collection()).insertOne(workspace);
    return workspace;
  } catch (error) {
    const createdByConcurrentRequest = await (await collection()).findOne({
      "members.userId": userId,
    });
    if (createdByConcurrentRequest) return createdByConcurrentRequest;
    throw error;
  }
}

export async function getWorkspaceMember(
  workspaceId: string,
  userId: string,
): Promise<WorkspaceMember | null> {
  if (!ObjectId.isValid(workspaceId)) throw new HttpError(400, "Invalid workspaceId");
  const workspace = await (await collection()).findOne(
    { _id: new ObjectId(workspaceId), "members.userId": userId },
    { projection: { members: 1 } },
  );
  return workspace?.members.find((member) => member.userId === userId) ?? null;
}
