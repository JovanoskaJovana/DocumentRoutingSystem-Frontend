import './App.css'
import {BrowserRouter, Routes, Route, Navigate, Outlet, useParams} from "react-router";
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
import InboxPage from './ui/pages/Inbox/InboxPage.jsx';
import DocumentsPage from './ui/pages/Documents/DocumentsPage.jsx';
import DocumentPage from './ui/pages/Document/DocumentPage.jsx';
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

// Old per-document pages now live as tabs on the document page.
const DocumentRedirect = ({ query }) => {
    const { documentId } = useParams();
    return <Navigate to={`/documents/${documentId}?${query}`} replace />;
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
                            <Route path="to-approve" element={<InboxPage />} />
                        </Route>
                        <Route path="my-documents" element={<DocumentsPage key="uploads" list="uploads" />} />
                        <Route path="department-documents" element={<DocumentsPage key="department" list="department" />} />
                        <Route path="downloads" element={<DocumentsPage key="downloads" list="downloads" />} />
                        <Route path="documents/:documentId" element={<DocumentPage />} />

                        {/* Redirects from the previous navigation */}
                        <Route path="inbox" element={<Navigate to="/to-approve" replace />} />
                        <Route path="approvals" element={<Navigate to="/to-approve" replace />} />
                        <Route path="documents" element={<Navigate to="/my-documents" replace />} />
                        <Route path="history" element={<Navigate to="/to-approve?tab=reviewed" replace />} />
                        <Route path="uploads" element={<Navigate to="/my-documents" replace />} />
                        <Route path="upload" element={<Navigate to="/my-documents?new=1" replace />} />
                        <Route path="department" element={<Navigate to="/department-documents" replace />} />
                        <Route path="documents/:documentId/actions" element={<DocumentRedirect query="tab=activity" />} />
                        <Route path="documents/:documentId/versions" element={<DocumentRedirect query="tab=versions" />} />
                        <Route path="documents/:documentId/downloads" element={<DocumentRedirect query="tab=downloads" />} />
                        <Route path="documents/:documentId/edit" element={<DocumentRedirect query="edit=1" />} />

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
