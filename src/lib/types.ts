import type { ObjectId } from "mongodb";

export type Role = "admin" | "member";

export interface UserDoc {
  _id?: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}

export interface ProjectDoc {
  _id?: ObjectId;
  name: string;
  url: string;
  category: string; // e.g. Portfolio, SaaS, Client Demo, E-commerce...
  tags: string[];
  client: string;
  notes: string;
  loginUsername: string;
  loginPasswordEncrypted: string; // stored via encryptSecret
  createdBy: string; // user id
  createdAt: Date;
  updatedAt: Date;
}

// Shape sent to the browser: the encrypted password is stripped and _id is
// stringified. This is what dashboard UI code should import.
export type ProjectPublic = Omit<ProjectDoc, "loginPasswordEncrypted" | "_id"> & {
  _id: string;
  hasPassword: boolean;
};
