import assert from "node:assert/strict";
import { applicationSchema } from "../lib/validations/application";

const base = {
  fullName: "Test Applicant",
  gender: "male" as const,
  universityId: "ASTU/1234/15",
  email: "test@astu.edu.et",
  phone: "0912345678",
  department: "Computer Science",
  githubUrl: "https://github.com/testuser",
  portfolioUrl: "",
  linkedinUrl: "https://linkedin.com/in/testuser",
  telegramHandle: "@testuser",
  skills: ["JavaScript", "Python"],
  timeCommitment: "3-4" as const,
  projects: [
    {
      githubRepoUrl: "https://github.com/testuser/demo",
      deployedUrl: "",
    },
  ],
  aboutYourself: "I am a student who enjoys building useful software with others.",
  skillsJourney: "I have been learning web development through practice and small projects.",
  workedInGroupProjects: "no" as const,
  groupProjectDetails: "",
};

assert.doesNotThrow(() => applicationSchema.parse(base));

assert.throws(() =>
  applicationSchema.parse({
    ...base,
    gender: "",
  }),
);

assert.throws(() =>
  applicationSchema.parse({
    ...base,
    skills: [],
  }),
);

assert.throws(() =>
  applicationSchema.parse({
    ...base,
    workedInGroupProjects: "yes",
    groupProjectDetails: "",
  }),
);

assert.doesNotThrow(() =>
  applicationSchema.parse({
    ...base,
    githubUrl: "github.com/testuser",
    telegramHandle: "testuser",
    projects: [],
  }),
);

console.log("application-schema.test.ts passed");
