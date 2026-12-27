import './App.css'
import {BrowserRouter, Routes, Route, Navigate, Outlet} from "react-router";
import { ToastContainer } from "react-toastify";
import Login from './ui/Login/Login.jsx';
import Layout from './ui/Layout/Layout.jsx';
import ProtectedRoute from './ui/EmployeeComponents/ProtectedRoute/ProtectedRoute';
import AdminRoute from './ui/AdminComponents/AdminRoute/AdminRoute.jsx';
import DepartmentList from './ui/AdminComponents/DepartmentComponent/DepartmentList.jsx';
import EmployeeList from './ui/AdminComponents/EmployeeComponent/EmployeeList.jsx';
import DepartmentDocumentsList from './ui/AdminComponents/DepartmentDocumentsComponent/DepartmenDocumentsList.jsx';
import KeywordSuggestions from './ui/AdminComponents/KeywordSuggestions.jsx';
import HomePage from './ui/pages/Home/HomePage.jsx';
import ToApprovePage from './ui/pages/Documents/ToApprovePage.jsx';
import MyDocumentsPage from './ui/pages/Documents/MyDocumentsPage.jsx';
import DepartmentDocumentsPage from './ui/pages/Documents/DepartmentDocumentsPage.jsx';
import DocumentLink from './ui/pages/Documents/DocumentLink.jsx';
import useAuth from './hooks/useAuth';

// Admins have their own start page.
const Home = () => {
    const { user } = useAuth();
    return user?.role === "ADMIN" ? <Navigate to="/suggestions" replace /> : <HomePage />;
};

// Only signatories receive documents to approve.
const ApproverRoute = () => {
    const { user } = useAuth();
    const canApprove = user?.role !== "ADMIN" && user?.employeeType !== "REGULAR";
    return canApprove ? <Outlet /> : <Navigate to="/" replace />;
};

const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login/>}/>

                <Route element={<ProtectedRoute/>}>
                    <Route path="/" element={<Layout />}>
                        <Route index element={<Home />} />
                        <Route element={<ApproverRoute />}>
                            <Route path="to-approve/:documentId?" element={<ToApprovePage />} />
                        </Route>
                        <Route path="my-documents/:documentId?" element={<MyDocumentsPage />} />
                        <Route path="department-documents/:documentId?" element={<DepartmentDocumentsPage />} />

                        {/* Links from the previous navigation */}
                        <Route path="documents/:documentId/*" element={<DocumentLink />} />
                        <Route path="inbox" element={<Navigate to="/to-approve" replace />} />
                        <Route path="approvals" element={<Navigate to="/to-approve" replace />} />
                        <Route path="documents" element={<Navigate to="/my-documents" replace />} />
                        <Route path="uploads" element={<Navigate to="/my-documents" replace />} />
                        <Route path="upload" element={<Navigate to="/?new=1" replace />} />
                        <Route path="history" element={<Navigate to="/department-documents" replace />} />
                        <Route path="department" element={<Navigate to="/department-documents" replace />} />

                        <Route element={<AdminRoute />}>
                            <Route path="suggestions" element={<KeywordSuggestions />} />
                            <Route path="departments" element={<DepartmentList />} />
                            <Route path="employees" element={<EmployeeList />} />
                            <Route path="department/documents" element={<DepartmentDocumentsList />} />
                        </Route>
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <ToastContainer position="bottom-center" autoClose={3200} hideProgressBar newestOnTop theme="dark" />
        </BrowserRouter>
    );
};

export default App;
