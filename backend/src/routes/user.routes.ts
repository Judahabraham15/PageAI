import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { defaultUser } from "../seed/seedData";

interface UserProfile {
  name: string;
  email: string;
  school: string;
  avatarInitial: string;
}

const COLLECTION = "user";

function readUser(): UserProfile {
  return getCollection<UserProfile>(COLLECTION, { ...defaultUser });
}

export const userRouter = Router();

/** GET /users/me */
userRouter.get(
  "/me",
  asyncHandler(async (_req, res) => {
    res.json(readUser());
  }),
);

/** PATCH /users/me */
userRouter.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const { name, email, school } = req.body ?? {};
    const current = readUser();
    const next: UserProfile = {
      ...current,
      ...(typeof name === "string" ? { name } : {}),
      ...(typeof email === "string" ? { email } : {}),
      ...(typeof school === "string" ? { school } : {}),
    };
    setCollection(COLLECTION, next);
    res.json({ success: true });
  }),
);

/** DELETE /users/me */
userRouter.delete(
  "/me",
  asyncHandler(async (_req, res) => {
    setCollection(COLLECTION, { ...defaultUser });
    res.json({ success: true });
  }),
);
