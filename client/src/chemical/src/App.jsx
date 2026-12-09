import { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '@chemical/layouts/MainLayout';
import { AuthProvider } from '@chemical/hooks/useAuth';

const lz = (f) => lazy(f);
const Home = lz(() => import('@chemical/pages/Home'));
const Products = lz(() => import('@chemical/pages/Products'));
const FindIngredient = lz(() => import('@chemical/pages/FindIngredient'));
const Applications = lz(() => import('@chemical/pages/Applications'));
const ApplicationDetail = lz(() => import('@chemical/pages/ApplicationDetail'));
const Solutions = lz(() => import('@chemical/pages/Solutions'));
const About = lz(() => import('@chemical/pages/About'));
const Resources = lz(() => import('@chemical/pages/Resources'));
const Contact = lz(() => import('@chemical/pages/Contact'));
const EnquiryPage = lz(() => import('@chemical/pages/EnquiryPage'));
const NotFound = lz(() => import('@chemical/pages/NotFound'));
const AdminLayout = lz(() => import('@chemical/layouts/AdminLayout'));
const Login = lz(() => import('@chemical/pages/admin/Login'));
const Dashboard = lz(() => import('@chemical/pages/admin/Dashboard'));
const AdminProducts = lz(() => import('@chemical/pages/admin/AdminProducts'));
const AdminCrud = lz(() => import('@chemical/pages/admin/AdminCrud'));
const AdminDocuments = lz(() => import('@chemical/pages/admin/AdminDocuments'));
const AdminInbox = lz(() => import('@chemical/pages/admin/AdminTable').then((m) => ({ default: m.AdminInbox })));
const AdminNote = lz(() => import('@chemical/pages/admin/AdminTable').then((m) => ({ default: m.AdminNote })));
const AdminSettings = lz(() => import('@chemical/pages/admin/AdminSettings'));

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:slug" element={<Products />} />
          <Route path="find-ingredient" element={<FindIngredient />} />
          <Route path="applications" element={<Applications />} />
          <Route path="applications/:slug" element={<ApplicationDetail />} />
          <Route path="solutions" element={<Solutions />} />
          <Route path="about" element={<About />} />
          <Route path="resources" element={<Resources />} />
          <Route path="contact" element={<Contact />} />
          <Route path="request-quote" element={<EnquiryPage kind="quote" />} />
          <Route path="request-sample" element={<EnquiryPage kind="sample" />} />
          <Route path="technical-enquiry" element={<EnquiryPage kind="technical" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCrud resource="categories" />} />
          <Route path="applications" element={<AdminCrud resource="applications" />} />
          <Route path="solutions" element={<AdminCrud resource="solutions" />} />
          <Route path="documents" element={<AdminDocuments />} />
          <Route path="blog" element={<AdminCrud resource="blog" />} />
          <Route path="resources" element={<AdminNote title="Resources" text="Resources are Documents grouped by type. Upload TDS, SDS, catalogues and guides under Documents." />} />
          <Route path="inbox/:type" element={<AdminInbox />} />
          <Route path="seo" element={<AdminNote title="SEO" text="Per-product and per-category SEO title and description are edited on each record. The sitemap is served at /sitemap.xml." />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
