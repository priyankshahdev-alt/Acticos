import { Navigate, Route, Routes } from "react-router-dom";

import { AdminLayout } from "@sports/components/admin/admin-layout";
import { RequireAuth, RequireStaff } from "@sports/components/auth/require-auth";
import { SiteLayout } from "@sports/components/layout/site-layout";
import { AboutPage } from "@sports/pages/about";
import { BharatArmyPage } from "@sports/pages/about/bharat-army";
import { CareersPage } from "@sports/pages/about/careers";
import { ClientsPage } from "@sports/pages/about/clients";
import { LeadershipPage } from "@sports/pages/about/leadership";
import { SportEventsPage } from "@sports/pages/about/sport-events";
import { AdminLoginPage } from "@sports/pages/admin-login";
import { AdminAuditPage } from "@sports/pages/admin/audit";
import { AdminDashboardPage } from "@sports/pages/admin/dashboard";
import { AdminFeesPage } from "@sports/pages/admin/fees";
import { AdminImagesPage } from "@sports/pages/admin/images";
import { AdminInquiriesPage } from "@sports/pages/admin/inquiries";
import { AdminMatchesPage } from "@sports/pages/admin/matches";
import { AdminNewsPage } from "@sports/pages/admin/news";
import { AdminPlayersPage } from "@sports/pages/admin/players";
import { AdminRegistrationsPage } from "@sports/pages/admin/registrations";
import { AdminSettingsPage } from "@sports/pages/admin/settings";
import { AdminTeamsPage } from "@sports/pages/admin/teams";
import { AdminTournamentsPage } from "@sports/pages/admin/tournaments";
import { AdminUsersPage } from "@sports/pages/admin/users";
import { BaplPage } from "@sports/pages/bapl";
import { BaplTournamentsPage } from "@sports/pages/bapl-tournaments";
import { BusinessVerticalDetailPage } from "@sports/pages/business-vertical-detail";
import { BusinessVerticalsPage } from "@sports/pages/business-verticals";
import { ContactPage } from "@sports/pages/contact";
import { DashboardPage } from "@sports/pages/dashboard";
import { DashboardIdCardPage } from "@sports/pages/dashboard-id-card";
import { DashboardProfilePage } from "@sports/pages/dashboard-profile";
import { EventDetailPage } from "@sports/pages/event-detail";
import { HomePage } from "@sports/pages/home";
import { ImagesPage } from "@sports/pages/images";
import { LeagueDetailPage } from "@sports/pages/league-detail";
import { PrivacyPolicyPage, TermsOfServicePage } from "@sports/pages/legal";
import { LoginPage } from "@sports/pages/login";
import { NewsPage } from "@sports/pages/news";
import { NewsDetailPage } from "@sports/pages/news-detail";
import { NotFoundPage } from "@sports/pages/not-found";
import { RegisterPage } from "@sports/pages/register";
import { ServiceDetailPage } from "@sports/pages/services/service-detail";
import { CricketToursPage } from "@sports/pages/services/cricket-tours";
import { ServicesPage } from "@sports/pages/services";
import { TournamentDetailPage } from "@sports/pages/tournament-detail";
import { TournamentsPage } from "@sports/pages/tournaments";
import { VerifyIdPage } from "@sports/pages/verify-id";

export default function App() {
  return (
    <Routes>
      <Route path="admin/login" element={<AdminLoginPage />} />

      <Route
        path="admin"
        element={
          <RequireStaff>
            <AdminLayout />
          </RequireStaff>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="tournaments" element={<AdminTournamentsPage />} />
        <Route path="players" element={<AdminPlayersPage />} />
        <Route path="teams" element={<AdminTeamsPage />} />
        <Route path="matches" element={<AdminMatchesPage />} />
        <Route path="registrations" element={<AdminRegistrationsPage />} />
        <Route path="fees" element={<AdminFeesPage />} />
        <Route path="images" element={<AdminImagesPage />} />
        <Route path="news" element={<AdminNewsPage />} />
        <Route path="inquiries" element={<AdminInquiriesPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>

      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />

        <Route path="tournaments" element={<TournamentsPage />} />
        <Route path="tournaments/:slug" element={<TournamentDetailPage />} />

        <Route path="about" element={<AboutPage />} />
        <Route path="about/sport-events" element={<SportEventsPage />} />
        <Route path="about/leadership" element={<LeadershipPage />} />
        <Route path="about/clients" element={<ClientsPage />} />
        <Route path="about/bharat-army" element={<BharatArmyPage />} />
        <Route path="about/careers" element={<CareersPage />} />

        <Route path="business-verticals" element={<BusinessVerticalsPage />} />
        <Route path="business-verticals/:slug" element={<BusinessVerticalDetailPage />} />

        <Route path="services" element={<ServicesPage />} />
        <Route path="services/cricket-tours" element={<CricketToursPage />} />
        <Route path="services/:slug" element={<ServiceDetailPage />} />

        <Route path="bapl" element={<BaplPage />} />
        <Route path="bapl/leagues/:slug" element={<LeagueDetailPage />} />
        <Route path="bapl/tournaments" element={<BaplTournamentsPage />} />

        <Route path="news" element={<NewsPage />} />
        <Route path="news/:slug" element={<NewsDetailPage />} />
        <Route path="images" element={<ImagesPage />} />
        <Route path="events/:slug" element={<EventDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="terms-of-service" element={<TermsOfServicePage />} />
        <Route path="verify/:userId" element={<VerifyIdPage />} />

        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route
          path="dashboard"
          element={
            <RequireAuth>
              <DashboardPage />
            </RequireAuth>
          }
        />
        <Route
          path="dashboard/profile"
          element={
            <RequireAuth>
              <DashboardProfilePage />
            </RequireAuth>
          }
        />
        <Route
          path="dashboard/id-card"
          element={
            <RequireAuth>
              <DashboardIdCardPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
