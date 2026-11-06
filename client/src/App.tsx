import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { PageLoader } from "./components/PageLoader";
import { ThemeProvider } from "./theme/ThemeContext";
import { Layout } from "./components/Layout";

const HomePage = lazy(() => import("./pages/HomePage").then((m) => ({ default: m.HomePage })));
const BooksPage = lazy(() => import("./pages/BooksPage").then((m) => ({ default: m.BooksPage })));
const BookDetailPage = lazy(() =>
  import("./pages/BookDetailPage").then((m) => ({ default: m.BookDetailPage }))
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);
const AdminLoginPage = lazy(() =>
  import("./pages/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import("./pages/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminTeamPage = lazy(() =>
  import("./pages/AdminTeamPage").then((m) => ({ default: m.AdminTeamPage }))
);
const AdminAccountPage = lazy(() =>
  import("./pages/AdminAccountPage").then((m) => ({ default: m.AdminAccountPage }))
);

export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="books" element={<BooksPage />} />
                <Route path="books/:slug" element={<BookDetailPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
              <Route path="admin/login" element={<AdminLoginPage />} />
              <Route path="admin" element={<AdminDashboardPage />} />
              <Route path="admin/team" element={<AdminTeamPage />} />
              <Route path="admin/account" element={<AdminAccountPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    </AuthProvider>
    </ThemeProvider>
  );
}
