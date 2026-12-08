
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import AdminSidebar from "../components/admin/AdminSidebar";

function AdminLayout() {
  return (
    <>
      <Navbar />

      <div className="flex min-h-screen bg-[#080B12]">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default AdminLayout;
