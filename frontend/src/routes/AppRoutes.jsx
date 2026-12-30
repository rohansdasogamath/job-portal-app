import { Route, Routes } from "react-router";
import { MainLayout } from "../layouts/MainLayout.jsx";
import { Applicants } from "../pages/Applicants.jsx";
import { JobDetails } from "../pages/JobDetails.jsx";
import { CreateJob, EditJob } from "../pages/JobEditor.jsx";
import { Jobs } from "../pages/Jobs.jsx";
import { Landing } from "../pages/Landing.jsx";
import { Login } from "../pages/Login.jsx";
import { ManageJobs } from "../pages/ManageJobs.jsx";
import { MyApplications } from "../pages/MyApplications.jsx";
import { NotFound } from "../pages/NotFound.jsx";
import { Register } from "../pages/Register.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Landing />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="jobs/:id" element={<JobDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        <Route element={<ProtectedRoute role="jobseeker" />}>
          <Route path="applications" element={<MyApplications />} />
        </Route>

        <Route path="recruiter/jobs" element={<ProtectedRoute role="recruiter" />}>
          <Route index element={<ManageJobs />} />
          <Route path="new" element={<CreateJob />} />
          <Route path=":id/edit" element={<EditJob />} />
          <Route path=":id/applicants" element={<Applicants />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
