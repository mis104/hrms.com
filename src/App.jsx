import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Indent from "./pages/Indent";
import SocialSite from "./pages/SocialSite";
import FindEnquiry from "./pages/FindEnquiry";
import CallTracker from "./pages/CallTracker";
import AfterJoiningWork from "./pages/AfterJoiningWork";
import Leaving from "./pages/Leaving";
import AfterLeavingWork from "./pages/AfterLeavingWork";
import Employee from "./pages/Employee";
import MyProfile from "./pages/MyProfile";
import EmployeeMobileHome from "./pages/EmployeeMobileHome";
import MyAttendance from "./pages/MyAttendance";
import LeaveRequest from "./pages/LeaveRequest";
import MySalary from "./pages/MySalary";
import CompanyCalendar from "./pages/CompanyCalendar";
import JoiningCalendar from "./pages/JoiningCalendar";
import ProtectedRoute from "./components/ProtectedRoute";
import Attendance from "./pages/Attendance";
import MarkAttendance from "./pages/MarkAttendance";
import MarkAttendanceErrorBoundary from "./components/MarkAttendanceErrorBoundary";
import OutstationAttendance from "./pages/OutstationAttendance";
import TaDa from "./pages/TaDa";
import LeaveManagement from "./pages/LeaveManagement";
import OfficialLeave from "./pages/OfficialLeave";
import Attendancedaily from "./pages/Attendancedaily";
import Report from "./pages/Report";
import Payroll from "./pages/Payroll";
import MisReport from "./pages/MisReport";
import Joining from "./pages/Joining";
import GatePass from "./pages/GatePass";
import GatePassRequest from "./pages/GatePassRequest";
import Documents from "./pages/Documents";
import Vendors from "./pages/Vendors";
import Videos from "./pages/Videos";
import Inventory from "./pages/Inventory";
import HrLeads from "./pages/HrLeads";
import OnlinePosting from "./pages/OnlinePosting";
import CallingForJobAgencies from "./pages/CallingForJobAgencies";
import FullFillPostion from "./pages/FullFillPostion";
import CheckSalarySlipAndResume from "./pages/CheckSalarySlipAndResume";
import JoiningLetterRelease from "./pages/JoiningLetterRelease";
import InductionTraining from "./pages/InductionTraining";
import InductionWelcome from "./pages/InductionWelcome";
import AssetAssignment from "./pages/AssetAssignment";
import Whatsapp from "./pages/Whatsapp";
import CandidateSortlisted from "./pages/CandidateSortlisted";
import VerificationBeforeInterview from "./pages/VerificationBeforeInterview";
import InterviewSelection from "./pages/InterviewSelection";
import InterviewScheduled from "./pages/InterviewScheduled";
import UserManagement from "./pages/UserManagement";
import OutstationMaster from "./pages/OutstationMaster";
import CompanyAssets from "./pages/CompanyAssets";
import ExitChecklist from "./pages/ExitChecklist";
import FeedManagement from "./pages/FeedManagement";
import ModulePlaceholder from "./pages/ModulePlaceholder";
import { placeholderRoutes } from "./config/hrModules";
import QuickLeaveAction from "./pages/QuickLeaveAction";
import QuickAdvanceAction from "./pages/QuickAdvanceAction";
import WhatsappService from "./pages/WhatsappService";
import LocalTravel from "./pages/LocalTravel";
import OutstationTravel from "./pages/OutstationTravel";
import AdvanceRequest from "./pages/AdvanceRequest";
import HodMaster from "./pages/HodMaster";
import { RefreshCw } from "lucide-react";

class GlobalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Global crash caught:", error, info);
  }

  handleReload = () => {
    try {
      localStorage.removeItem("mark_attendance_data_cache_v1");
      localStorage.removeItem("employee_mobile_feed_cache_v2");
    } catch {}
    this.setState({ hasError: false });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#f4f7fb]">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 mb-4 ring-1 ring-teal-100">
              <RefreshCw size={24} className="text-teal-600" />
            </div>
            <h2 className="text-base font-black text-slate-950">App Reloading</h2>
            <p className="mt-2 text-xs font-semibold text-slate-500">
              App refreshed. Tap below to continue.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-sm font-black text-white shadow-lg transition hover:bg-teal-700"
            >
              <RefreshCw size={18} />
              Open App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <div className="gradient-bg min-h-screen">
      <GlobalErrorBoundary>
        <Router>
          <Toaster position="top-right" />
          <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/quick-leave" element={<QuickLeaveAction />} />
          <Route path="/leave-action" element={<QuickLeaveAction />} />
          <Route path="/quick-advance" element={<QuickAdvanceAction />} />
          <Route path="/advance-action" element={<QuickAdvanceAction />} />


          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="indent" element={<Indent />} />
            {/* <Route path="social-site" element={<SocialSite />} /> */}
            <Route path="find-enquiry" element={<FindEnquiry />} />
            <Route path="call-tracker" element={<CallTracker />} />
            <Route path="joining" element={<Joining />} />
            <Route path="check-salary-slip-and-resume" element={<CheckSalarySlipAndResume />} />
            <Route path="joining-letter-release" element={<JoiningLetterRelease />} />
            <Route path="induction-or-training" element={<InductionTraining />} />
            <Route path="induction-or-welcome" element={<InductionWelcome />} />
            <Route path="asset-assignment" element={<AssetAssignment />} />
            <Route path="after-joining-work" element={<AfterJoiningWork />} />
            <Route path="leaving" element={<Leaving />} />
            <Route path="after-leaving-work" element={<AfterLeavingWork />} />
            <Route path="employee" element={<Employee />} />
            <Route path="employee-mobile" element={<EmployeeMobileHome />} />
            <Route path="my-profile" element={<MyProfile />} />
            <Route path="employee-profile" element={<MyProfile />} />
            <Route path="my-attendance" element={<MyAttendance />} />
            <Route path="leave-request" element={<LeaveRequest />} />
            <Route path="my-salary" element={<MySalary />} />
            <Route path="company-calendar" element={<CompanyCalendar />} />
            <Route path="joining_calendar" element={<JoiningCalendar />} />
            <Route path="leave-management" element={<LeaveManagement />} />
            <Route path="official-leave" element={<OfficialLeave />} />
            <Route path="gate-pass" element={<GatePass />} />
            <Route path="gate-pass-request" element={<GatePassRequest />} />
            <Route
              path="mark-attendance"
              element={
                <MarkAttendanceErrorBoundary>
                  <MarkAttendance />
                </MarkAttendanceErrorBoundary>
              }
            />
            <Route path="attendance" element={<Attendance />} />
            <Route path="outstation-attendance" element={<OutstationAttendance />} />
            <Route path="ta-da" element={<TaDa />} />
            <Route path="local-travel" element={<LocalTravel />} />
            <Route path="outstation-travel" element={<OutstationTravel />} />
            <Route path="advance-request" element={<AdvanceRequest />} />
            <Route path="advance" element={<AdvanceRequest />} />
            <Route path="attendancedaily" element={<Attendancedaily />} />
            <Route path="report" element={<Report />} />
            <Route path="payroll" element={<Payroll />} />
            <Route path="misreport" element={<MisReport />} />
            <Route path="leaving" element={<Leaving />} />

            <Route path="online_posting" element={<OnlinePosting />} />
            <Route path="calling_for_job_agencies" element={<CallingForJobAgencies />} />
            <Route path="whatsapp" element={<Whatsapp />} />
            <Route path="full_fill_position" element={<FullFillPostion />} />
            <Route path="candidate_shortlisted" element={<CandidateSortlisted />} />
            <Route path="candidate_sortlisted" element={<CandidateSortlisted />} />
            <Route path="verification_before_interview" element={<VerificationBeforeInterview />} />
            <Route path="interview-scheduled" element={<InterviewScheduled />} />
            <Route path="interview_final_selection" element={<InterviewSelection />} />

            <Route path="documents" element={<Documents />} />
            <Route path="vendor" element={<Vendors />} />
            <Route path="video" element={<Videos />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="hrleads" element={<HrLeads />} />
            <Route path="user-management" element={<UserManagement />} />
            <Route path="outstation-master" element={<OutstationMaster />} />
            <Route path="company-assets" element={<CompanyAssets />} />
            <Route path="exit-checklist" element={<ExitChecklist />} />
            <Route path="feed-management" element={<FeedManagement />} />
            <Route path="whatsapp-service" element={<WhatsappService />} />
            <Route path="settings/whatsapp-service" element={<WhatsappService />} />
            <Route path="hod-master" element={<HodMaster />} />
            <Route path="settings/hod-master" element={<HodMaster />} />
            {placeholderRoutes.map((route) => (
              <Route
                key={route.path}
                path={route.path.replace(/^\//, "")}
                element={<ModulePlaceholder title={route.label} moduleName={route.module} />}
              />
            ))}
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      </GlobalErrorBoundary>
    </div>
  );
}

export default App;
