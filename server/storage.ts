import type { InsertUser, User } from "@shared/schema";
import bcrypt from "bcryptjs";

// In-memory storage untuk demo (production gunakan database)
const users: Map<string, User> = new Map();

// Seed default user
const seedDefaultUser = async () => {
  const defaultUsername = "admin";
  if (!users.has(defaultUsername)) {
    const hashedPassword = await bcrypt.hash("server123", 10);
    const defaultUser: User = {
      id: "default-admin-id",
      username: defaultUsername,
      password: hashedPassword,
    };
    users.set(defaultUsername, defaultUser);
  }
};

seedDefaultUser();

export interface IStorage {
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  validatePassword(password: string, hash: string): Promise<boolean>;
}

class MemoryStorage implements IStorage {
  async getUserByUsername(username: string): Promise<User | undefined> {
    return users.get(username);
  }

  async createUser(user: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const newUser: User = {
      id: `user-${Date.now()}`,
      username: user.username,
      password: hashedPassword,
    };
    users.set(user.username, newUser);
    return newUser;
  }

  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}

export const storage: IStorage = new MemoryStorage();
