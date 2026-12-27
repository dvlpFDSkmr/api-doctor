import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

// bcrypt.hash(password) runs on register, due to salt rounds for two persons using same password of registering, will have different hashes generated
export const hashPassword = (plainPassword: string) => bcrypt.hash(plainPassword, SALT_ROUNDS);
// compare runs on login, but how we match?

// 1. Salt is saved in db, and stays inside passwordHASH
// 2. login does ki saved passowrdHASH se salt wala part nikala
// 3. typed wala password usi salt se hash kiya and compare both hashes 
export const verifyPassword = (plainP: string, hashP: string) => bcrypt.compare(plainP, hashP);
