import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import {
  Package,
  ShoppingCart,
  Users,
  Eye,
  IndianRupee,
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  CalendarDays,
  Activity,
  CreditCard,
  Boxes,
  ArrowUpRight,
  Store,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

const COLORS = [
  "#008CFF",
  "#2563EB",
  "#06B6D4",
  "#8B5CF6",
  "#10B981",
  "#F59E0B",
  "#EC4899",
];

const formatCurrency = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const formatNumber = (number = 0) => {
  return new Intl.NumberFormat("en-IN").format(number || 0);
};

const getDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateRange = (range) => {
  const today = new Date();
  const endDate = getDateString(today);
  const start = new Date(today);

  switch (range) {
    case "today":
      break;
    case "7days":
      start.setDate(today.getDate() - 6);
      break;
    case "30days":
      start.setDate(today.getDate() - 29);
      break;
    case "90days":
      start.setDate(today.getDate() - 89);
      break;
    case "year":
      start.setMonth(0, 1);
      break;
    default:
      start.setDate(today.getDate() - 29);
  }

  return {
    startDate: getDateString(start),
    endDate,
  };
};

const formatChartDate = (date) => {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const Card = ({ children, className = "" }) => {
  return (
    <div
      className={`rounded-xl border border-[#263244] bg-[#111827] ${className}`}
    >
      {children}
    </div>
  );
};

const SectionHeader = ({ title, description, action }) => {
  return (
    <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        )}
      </div>

      {action}
    </div>
  );
};

const SummaryCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-blue-400",
  iconBackground = "bg-blue-500/10",
}) => {
  return (
    <Card className="p-5 transition-colors duration-200 hover:border-[#3B82F6]/50">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-400">{title}</p>

          <h3 className="mt-3 break-words text-2xl font-bold tracking-tight text-white">
            {value}
          </h3>
        </div>

        <div className={`shrink-0 rounded-lg p-3 ${iconBackground}`}>
          <Icon size={21} className={iconColor} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="flex items-center gap-1 text-xs font-medium text-blue-400">
          <ArrowUpRight size={14} />
          Analytics
        </span>

        <span className="text-xs text-gray-500">{description}</span>
      </div>
    </Card>
  );
};

const ChartCard = ({ title, description, children }) => {
  return (
    <Card className="p-5">
      <SectionHeader title={title} description={description} />
      {children}
    </Card>
  );
};

const EmptyState = ({ message }) => {
  return (
    <div className="flex h-full min-h-[220px] items-center justify-center">
      <div className="text-center">
        <Activity size={28} className="mx-auto text-gray-600" />
        <p className="mt-3 text-sm text-gray-500">{message}</p>
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label, currency = false }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-[#34445D] bg-[#080B12] px-4 py-3 shadow-xl">
      {label && (
        <p className="mb-2 text-xs font-medium text-gray-400">{label}</p>
      )}

      {payload.map((item, index) => (
        <div
          key={`${item.dataKey}-${index}`}
          className="flex items-center gap-2 text-sm"
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: item.color }}
          />

          <span className="text-gray-300">{item.name}:</span>

          <span className="font-semibold text-white">
            {currency
              ? formatCurrency(item.value)
              : formatNumber(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const initialRange = getDateRange("30days");

  const [range, setRange] = useState("30days");
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Manual dashboard refresh
  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const adminToken = localStorage.getItem("adminToken");

      if (!adminToken) {
        throw new Error("Admin authentication token not found.");
      }

      const response = await axios.get(
        `${API_URL}/admin/dashboard/analytics`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
          params: {
            startDate,
            endDate,
          },
        }
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Unable to load dashboard analytics."
        );
      }

      setDashboard(response.data);
    } catch (error) {
      console.error("Dashboard fetch error:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Failed to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  // Initial dashboard loading and date-range changes
  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const adminToken = localStorage.getItem("adminToken");

        if (!adminToken) {
          throw new Error("Admin authentication token not found.");
        }

        const response = await axios.get(
          `${API_URL}/admin/dashboard/analytics`,
          {
            headers: {
              Authorization: `Bearer ${adminToken}`,
            },
            params: {
              startDate,
              endDate,
            },
          }
        );

        if (!response.data?.success) {
          throw new Error(
            response.data?.message || "Unable to load dashboard analytics."
          );
        }

        if (!cancelled) {
          setDashboard(response.data);
          setError("");
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);

        if (!cancelled) {
          setError(
            error.response?.data?.message ||
              error.message ||
              "Failed to load dashboard analytics."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [startDate, endDate]);

  const handleRangeChange = (value) => {
    setRange(value);

    if (value !== "custom") {
      const dates = getDateRange(value);
      setStartDate(dates.startDate);
      setEndDate(dates.endDate);
    }
  };

  const overview = dashboard?.overview || {};
  const orders = dashboard?.orders || {};
  const payments = dashboard?.payments || {};
  const sales = dashboard?.sales || {};
  const customers = dashboard?.customers || {};
  const visitors = dashboard?.visitors || {};
  const products = dashboard?.products || {};

  const orderStatus = orders.orderStatus || {};
  const paymentStatus = payments.paymentStatus || {};

  const orderChartData = Object.entries(orderStatus).map(
    ([name, value]) => ({
      name,
      orders: value,
    })
  );

  const paymentChartData = (payments.paymentMethods || []).map((method) => ({
    name: method._id,
    value: method.count,
    amount: method.amount,
  }));

  const revenueChartData = (sales.revenueGraph || []).map((item) => ({
    date: item._id,
    revenue: item.revenue,
    orders: item.orders,
  }));

  const customerChartData = (customers.registrationGraph || []).map(
    (item) => ({
      date: item._id,
      customers: item.customers,
    })
  );

  const visitorChartData = (visitors.visitorGraph || []).map((item) => ({
    date: item._id,
    visitors: item.visitors,
  }));

  const categoryChartData = (sales.categorySales || []).map((item) => ({
    category: item._id,
    sales: item.sales,
    quantity: item.quantitySold,
  }));

  const topSelling = products.topSelling || [];
  const lowStock = products.lowStock || [];

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={32}
            className="mx-auto animate-spin text-blue-500"
          />
          <p className="mt-4 text-sm text-gray-400">
            Loading NEXCORE analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md p-8 text-center">
          <AlertTriangle size={36} className="mx-auto text-red-400" />

          <h2 className="mt-4 text-lg font-semibold text-white">
            Unable to load dashboard
          </h2>

          <p className="mt-2 text-sm text-gray-400">{error}</p>

          <button
            type="button"
            onClick={fetchDashboard}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Try Again
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#080B12] pb-8 text-white">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-500/10 p-2">
              <Store size={21} className="text-blue-400" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              NEXCORE ADMIN
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Monitor your store performance and business analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-[#263244] bg-[#111827] px-3 py-2.5">
            <CalendarDays size={16} className="text-blue-400" />

            <select
              value={range}
              onChange={(e) => handleRangeChange(e.target.value)}
              className="max-w-[150px] cursor-pointer bg-transparent text-sm text-gray-200 outline-none"
            >
              <option className="bg-[#111827]" value="today">
                Today
              </option>
              <option className="bg-[#111827]" value="7days">
                Last 7 Days
              </option>
              <option className="bg-[#111827]" value="30days">
                Last 30 Days
              </option>
              <option className="bg-[#111827]" value="90days">
                Last 90 Days
              </option>
              <option className="bg-[#111827]" value="year">
                This Year
              </option>
              <option className="bg-[#111827]" value="custom">
                Custom Range
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Custom Date Range */}
      {range === "custom" && (
        <Card className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-white">
              Custom Date Range
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Select the period for your analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-[#263244] bg-[#080B12] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
            />

            <span className="text-xs text-gray-500">to</span>

            <input
              type="date"
              value={endDate}
              min={startDate}
              max={getDateString(new Date())}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-[#263244] bg-[#080B12] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>
        </Card>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {/* Loading Indicator During Refresh */}
      {loading && dashboard && (
        <div className="flex items-center gap-2 text-xs text-blue-400">
          <RefreshCw size={14} className="animate-spin" />
          Updating dashboard...
        </div>
      )}

      {/* KPI Cards */}
      <section>
        <SectionHeader
          title="Business Performance"
          description="Key metrics from your NEXCORE store."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Revenue"
            value={formatCurrency(overview.totalRevenue)}
            description="Revenue in selected period"
            icon={IndianRupee}
          />

          <SummaryCard
            title="Total Orders"
            value={formatNumber(overview.totalOrders)}
            description={`${formatNumber(overview.paidOrders)} paid orders`}
            icon={ShoppingCart}
            iconColor="text-cyan-400"
            iconBackground="bg-cyan-500/10"
          />

          <SummaryCard
            title="Total Customers"
            value={formatNumber(overview.totalCustomers)}
            description={`${formatNumber(overview.newCustomers)} new in period`}
            icon={Users}
            iconColor="text-purple-400"
            iconBackground="bg-purple-500/10"
          />

          <SummaryCard
            title="Unique Visitors"
            value={formatNumber(overview.totalVisitors)}
            description="All-time unique visitors"
            icon={Eye}
            iconColor="text-emerald-400"
            iconBackground="bg-emerald-500/10"
          />

          <SummaryCard
            title="Total Products"
            value={formatNumber(overview.totalProducts)}
            description={`${formatNumber(overview.activeProducts)} active products`}
            icon={Package}
          />

          <SummaryCard
            title="Page Views"
            value={formatNumber(overview.totalPageViews)}
            description="Tracked page views"
            icon={Activity}
            iconColor="text-cyan-400"
            iconBackground="bg-cyan-500/10"
          />

          <SummaryCard
            title="Today's Visitors"
            value={formatNumber(overview.todayVisitors)}
            description="Visitors recorded today"
            icon={TrendingUp}
            iconColor="text-amber-400"
            iconBackground="bg-amber-500/10"
          />

          <SummaryCard
            title="Returning Visitors"
            value={formatNumber(overview.returningVisitors)}
            description="Returning visitors"
            icon={Users}
            iconColor="text-purple-400"
            iconBackground="bg-purple-500/10"
          />
        </div>
      </section>

      {/* Revenue Analytics */}
      <section>
        <ChartCard
          title="Revenue Analytics"
          description="Revenue and order activity over the selected period."
        >
          {revenueChartData.length > 0 ? (
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={revenueChartData}
                  margin={{ top: 10, right: 15, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263244"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatChartDate}
                    stroke="#718096"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="#718096"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <Tooltip
                    labelFormatter={formatChartDate}
                    content={<CustomTooltip currency />}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "12px",
                      color: "#9CA3AF",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#008CFF"
                    strokeWidth={3}
                    dot={{ fill: "#008CFF", r: 4 }}
                    activeDot={{ r: 7, stroke: "#fff", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No revenue data available for this period." />
          )}
        </ChartCard>
      </section>

      {/* Customer and Visitor Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Customer Registrations"
          description="New customer registrations over time."
        >
          {customerChartData.length > 0 ? (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={customerChartData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263244"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatChartDate}
                    stroke="#718096"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="#718096"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />

                  <Tooltip
                    labelFormatter={formatChartDate}
                    content={<CustomTooltip />}
                  />

                  <Bar
                    dataKey="customers"
                    name="Customers"
                    fill="#008CFF"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={45}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No customer registration data available." />
          )}
        </ChartCard>

        <ChartCard
          title="Daily Visitors"
          description="Unique visitors recorded each day."
        >
          {visitorChartData.length > 0 ? (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={visitorChartData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263244"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={formatChartDate}
                    stroke="#718096"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="#718096"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />

                  <Tooltip
                    labelFormatter={formatChartDate}
                    content={<CustomTooltip />}
                  />

                  <Line
                    type="monotone"
                    dataKey="visitors"
                    name="Visitors"
                    stroke="#8B5CF6"
                    strokeWidth={3}
                    dot={{ fill: "#8B5CF6", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No visitor data available for this period." />
          )}
        </ChartCard>
      </section>

      {/* Order and Payment Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Order Status"
          description="Distribution of orders by their current status."
        >
          {orderChartData.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={orderChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263244"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    stroke="#718096"
                    fontSize={11}
                    allowDecimals={false}
                  />

                  <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    stroke="#A0AEC0"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  <Bar
                    dataKey="orders"
                    name="Orders"
                    fill="#008CFF"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No order status data available." />
          )}
        </ChartCard>

        <ChartCard
          title="Payment Methods"
          description="Orders and payment amounts by payment method."
        >
          {paymentChartData.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={4}
                    stroke="none"
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {paymentChartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name, item) => [
                      `${value} orders | ${formatCurrency(
                        item.payload.amount
                      )}`,
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: "#080B12",
                      border: "1px solid #263244",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "12px",
                      color: "#9CA3AF",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No payment data available." />
          )}
        </ChartCard>
      </section>

      {/* Payment Status */}
      <section>
        <Card className="p-5">
          <SectionHeader
            title="Payment Overview"
            description="Current payment status distribution."
          />

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-lg border border-[#263244] bg-[#080B12] p-4">
              <div className="flex items-center gap-2">
                <CreditCard size={17} className="text-yellow-400" />
                <p className="text-xs text-gray-400">Pending</p>
              </div>
              <h3 className="mt-3 text-2xl font-bold text-yellow-400">
                {formatNumber(paymentStatus.Pending)}
              </h3>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#080B12] p-4">
              <div className="flex items-center gap-2">
                <CreditCard size={17} className="text-emerald-400" />
                <p className="text-xs text-gray-400">Paid</p>
              </div>
              <h3 className="mt-3 text-2xl font-bold text-emerald-400">
                {formatNumber(paymentStatus.Paid)}
              </h3>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#080B12] p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle size={17} className="text-red-400" />
                <p className="text-xs text-gray-400">Failed</p>
              </div>
              <h3 className="mt-3 text-2xl font-bold text-red-400">
                {formatNumber(paymentStatus.Failed)}
              </h3>
            </div>

            <div className="rounded-lg border border-[#263244] bg-[#080B12] p-4">
              <div className="flex items-center gap-2">
                <RefreshCw size={17} className="text-purple-400" />
                <p className="text-xs text-gray-400">Refunded</p>
              </div>
              <h3 className="mt-3 text-2xl font-bold text-purple-400">
                {formatNumber(paymentStatus.Refunded)}
              </h3>
            </div>
          </div>
        </Card>
      </section>

      {/* Product Analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <SectionHeader
            title="Top-Selling Products"
            description="Products ranked by quantity sold."
            action={
              <div className="rounded-lg bg-blue-500/10 p-2">
                <TrendingUp size={18} className="text-blue-400" />
              </div>
            }
          />

          {topSelling.length > 0 ? (
            <div className="space-y-1">
              {topSelling.slice(0, 5).map((product, index) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-3 transition hover:bg-[#080B12]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                        index === 0
                          ? "bg-blue-500/15 text-blue-400"
                          : "bg-[#1B2638] text-gray-400"
                      }`}
                    >
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {formatNumber(product.quantitySold)} units sold
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-white">
                    {formatCurrency(product.sales)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No product sales available." />
          )}
        </Card>

        <ChartCard
          title="Category Sales"
          description="Revenue generated by product category."
        >
          {categoryChartData.length > 0 ? (
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263244"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    stroke="#718096"
                    fontSize={11}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <YAxis
                    dataKey="category"
                    type="category"
                    width={110}
                    stroke="#A0AEC0"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    formatter={(value, name) => [
                      name === "Revenue"
                        ? formatCurrency(value)
                        : formatNumber(value),
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: "#080B12",
                      border: "1px solid #263244",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                  />

                  <Bar
                    dataKey="sales"
                    name="Revenue"
                    fill="#008CFF"
                    radius={[0, 5, 5, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No category sales available." />
          )}
        </ChartCard>
      </section>

      {/* Inventory */}
      <section>
        <Card className="p-5">
          <SectionHeader
            title="Low Stock Products"
            description="Products with limited available inventory."
            action={
              <div className="flex items-center gap-2 rounded-lg bg-yellow-500/10 px-3 py-2 text-xs font-medium text-yellow-400">
                <AlertTriangle size={15} />
                {lowStock.length} Products
              </div>
            }
          />

          {lowStock.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left">
                <thead>
                  <tr className="border-b border-[#263244] text-xs uppercase tracking-wider text-gray-500">
                    <th className="px-3 py-3 font-medium">Product</th>
                    <th className="px-3 py-3 font-medium">Stock Status</th>
                    <th className="px-3 py-3 text-right font-medium">
                      Available
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {lowStock.map((product) => (
                    <tr
                      key={product._id}
                      className="border-b border-[#263244] last:border-0 hover:bg-[#080B12]"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-yellow-500/10 p-2">
                            <Boxes size={17} className="text-yellow-400" />
                          </div>

                          <span className="text-sm font-medium text-white">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-2.5 py-1 text-xs font-medium text-yellow-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
                          Low Stock
                        </span>
                      </td>

                      <td className="px-3 py-4 text-right">
                        <span className="text-sm font-semibold text-white">
                          {formatNumber(product.stock)} units
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState message="All products have sufficient stock." />
          )}
        </Card>
      </section>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-2 border-t border-[#263244] pt-5 text-xs text-gray-500 sm:flex-row">
        <p>NEXCORE Admin Analytics</p>

        <p>
          Showing data from {startDate} to {endDate}
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;