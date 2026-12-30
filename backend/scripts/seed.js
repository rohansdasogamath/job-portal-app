// Adds demo data for development. It never deletes anything.
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import { env } from "../src/config/env.js";
import { Job } from "../src/models/Job.js";
import { User } from "../src/models/User.js";
import { registerUser } from "../src/services/authService.js";

const PASSWORD = "Password123";

const JOBS = [
  ["Junior React Developer", "Hyderabad", "full-time", 0, ["React", "JavaScript", "CSS"]],
  ["Node.js Backend Intern", "Bengaluru", "internship", 0, ["Node.js", "Express", "MongoDB"]],
  ["Full-Stack Developer", "Pune", "full-time", 2, ["React", "Node.js", "MongoDB"]],
  ["QA Engineer", "Chennai", "contract", 1, ["Testing", "Postman", "Jest"]],
  ["Support Engineer (Weekends)", "Remote", "part-time", 0, ["Communication", "SQL"]],
];

if (env.isProduction) {
  console.error("Refusing to add demo accounts to a production environment");
  process.exit(1);
}

await connectDB();
console.log(`Database: ${mongoose.connection.name}`);

if (await User.exists({ email: "recruiter@example.com" })) {
  console.log("Demo data already exists. Nothing was changed");
} else {
  const recruiter = await registerUser({
    name: "Demo Recruiter",
    email: "recruiter@example.com",
    password: PASSWORD,
    role: "recruiter",
    companyName: "Example Technologies",
  });
  await registerUser({
    name: "Demo Job Seeker",
    email: "jobseeker@example.com",
    password: PASSWORD,
    role: "jobseeker",
  });
  await Job.create(
    JOBS.map(([title, location, employmentType, minExperience, skills]) => ({
      title,
      location,
      employmentType,
      minExperience,
      skills,
      description: `We are looking for a ${title} to join our team.\n\nYou will work with ${skills.join(", ")}, take part in code reviews and learn from experienced colleagues.`,
      recruiter: recruiter._id,
      companyName: recruiter.companyName,
    })),
    { ordered: true }
  );
  console.log(`Added recruiter@example.com and jobseeker@example.com (password: ${PASSWORD})`);
}
await mongoose.disconnect();
