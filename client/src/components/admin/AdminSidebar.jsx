
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  CreditCard,
  Users,
  BarChart3,
  RotateCcw,
  LogOut,
  Images,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Products",
    path: "/admin/products",
    icon: Package,
  },
  {
    name: "Categories",
    path: "/admin/categories",
    icon: Tags,
  },
  {
    name: "Banners",
    path: "/admin/banners",
    icon: Images,
  },
  {
    name: "Orders",
    path: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    name: "Payments",
    path: "/admin/payments",
    icon: CreditCard,
  },
  {
    name: "Customers",
    path: "/admin/customers",
    icon: Users,
  },
  {
    name: "Analytics",
    path: "/admin/analytics",
    icon: BarChart3,
  },
  {
    name: "Returns",
    path: "/admin/returns",
    icon: RotateCcw,
  },
];

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login", { replace: true });
  };

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-[#263244] bg-[#111827] p-4">
      <h2 className="mb-6 text-lg font-bold text-white">
        Admin Panel
      </h2>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                  isActive
                    ? "bg-blue-500 text-white"
                    : "text-gray-400 hover:bg-[#1F2937] hover:text-white"
                }`
              }
            >
              <Icon size={19} />

              <span className="text-sm font-medium">
                {item.name}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-6 flex w-full items-center gap-3 rounded-lg border border-red-500/20 px-4 py-3 text-red-400 transition-colors hover:bg-red-500 hover:text-white"
      >
        <LogOut size={19} />

        <span className="text-sm font-medium">
          Logout
        </span>
      </button>
    </aside>
  );
}

export default AdminSidebar;
