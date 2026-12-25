import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export const hashPassword = (plainPassword: string) => bcrypt.hash(plainPassword, SALT_ROUNDS);
export const verifyPassword = (plainP: string, hashP: string) => bcrypt.compare(plainP, hashP);
