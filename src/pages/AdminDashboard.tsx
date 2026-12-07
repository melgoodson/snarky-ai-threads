import { useState, useEffect } from "react";
import { AdminFeaturedSchedule } from "@/components/admin/AdminFeaturedSchedule";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  Download, 
  Search, 
  Package, 
  AlertCircle, 
  Loader2, 
  Settings, 
  Warehouse, 
  ShoppingBag,
  TrendingUp,
  DollarSign,
  Users,
  ShoppingCart,
  BarChart3,
  Calendar,
  CalendarDays,
  FileText,
  HelpCircle,
  RefreshCw
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";

// ISO 3166-1 alpha-2 → full country name
const ISO_COUNTRY_NAMES: Record<string, string> = {
  AF: 'Afghanistan', AL: 'Albania', DZ: 'Algeria', AD: 'Andorra', AO: 'Angola',
  AG: 'Antigua & Barbuda', AR: 'Argentina', AM: 'Armenia', AU: 'Australia',
  AT: 'Austria', AZ: 'Azerbaijan', BS: 'Bahamas', BH: 'Bahrain', BD: 'Bangladesh',
  BB: 'Barbados', BY: 'Belarus', BE: 'Belgium', BZ: 'Belize', BJ: 'Benin',
  BT: 'Bhutan', BO: 'Bolivia', BA: 'Bosnia & Herzegovina', BW: 'Botswana',
  BR: 'Brazil', BN: 'Brunei', BG: 'Bulgaria', BF: 'Burkina Faso', BI: 'Burundi',
  CV: 'Cabo Verde', KH: 'Cambodia', CM: 'Cameroon', CA: 'Canada',
  CF: 'Central African Rep.', TD: 'Chad', CL: 'Chile', CN: 'China',
  CO: 'Colombia', KM: 'Comoros', CD: 'Congo (DRC)', CG: 'Congo (Rep.)',
  CR: 'Costa Rica', CI: "Côte d'Ivoire", HR: 'Croatia', CU: 'Cuba',
  CY: 'Cyprus', CZ: 'Czech Republic', DK: 'Denmark', DJ: 'Djibouti',
  DM: 'Dominica', DO: 'Dominican Republic', EC: 'Ecuador', EG: 'Egypt',
  SV: 'El Salvador', GQ: 'Equatorial Guinea', ER: 'Eritrea', EE: 'Estonia',
  SZ: 'Eswatini', ET: 'Ethiopia', FJ: 'Fiji', FI: 'Finland', FR: 'France',
  GA: 'Gabon', GM: 'Gambia', GE: 'Georgia', DE: 'Germany', GH: 'Ghana',
  GR: 'Greece', GD: 'Grenada', GT: 'Guatemala', GN: 'Guinea',
  GW: 'Guinea-Bissau', GY: 'Guyana', HT: 'Haiti', HN: 'Honduras',
  HU: 'Hungary', IS: 'Iceland', IN: 'India', ID: 'Indonesia', IR: 'Iran',
  IQ: 'Iraq', IE: 'Ireland', IL: 'Israel', IT: 'Italy', JM: 'Jamaica',
  JP: 'Japan', JO: 'Jordan', KZ: 'Kazakhstan', KE: 'Kenya', KI: 'Kiribati',
  KW: 'Kuwait', KG: 'Kyrgyzstan', LA: 'Laos', LV: 'Latvia', LB: 'Lebanon',
  LS: 'Lesotho', LR: 'Liberia', LY: 'Libya', LI: 'Liechtenstein',
  LT: 'Lithuania', LU: 'Luxembourg', MG: 'Madagascar', MW: 'Malawi',
  MY: 'Malaysia', MV: 'Maldives', ML: 'Mali', MT: 'Malta', MH: 'Marshall Islands',
  MR: 'Mauritania', MU: 'Mauritius', MX: 'Mexico', FM: 'Micronesia',
  MD: 'Moldova', MC: 'Monaco', MN: 'Mongolia', ME: 'Montenegro', MA: 'Morocco',
  MZ: 'Mozambique', MM: 'Myanmar', NA: 'Namibia', NR: 'Nauru', NP: 'Nepal',
  NL: 'Netherlands', NZ: 'New Zealand', NI: 'Nicaragua', NE: 'Niger',
  NG: 'Nigeria', NO: 'Norway', OM: 'Oman', PK: 'Pakistan', PW: 'Palau',
  PA: 'Panama', PG: 'Papua New Guinea', PY: 'Paraguay', PE: 'Peru',
  PH: 'Philippines', PL: 'Poland', PT: 'Portugal', QA: 'Qatar', RO: 'Romania',
  RU: 'Russia', RW: 'Rwanda', KN: 'Saint Kitts & Nevis', LC: 'Saint Lucia',
  VC: 'Saint Vincent', WS: 'Samoa', SM: 'San Marino', ST: 'São Tomé & Príncipe',
  SA: 'Saudi Arabia', SN: 'Senegal', RS: 'Serbia', SC: 'Seychelles',
  SL: 'Sierra Leone', SG: 'Singapore', SK: 'Slovakia', SI: 'Slovenia',
  SB: 'Solomon Islands', SO: 'Somalia', ZA: 'South Africa', SS: 'South Sudan',
  ES: 'Spain', LK: 'Sri Lanka', SD: 'Sudan', SR: 'Suriname', SE: 'Sweden',
  CH: 'Switzerland', SY: 'Syria', TW: 'Taiwan', TJ: 'Tajikistan',
  TZ: 'Tanzania', TH: 'Thailand', TL: 'Timor-Leste', TG: 'Togo',
  TO: 'Tonga', TT: 'Trinidad & Tobago', TN: 'Tunisia', TR: 'Turkey',
  TM: 'Turkmenistan', TV: 'Tuvalu', UG: 'Uganda', UA: 'Ukraine',
  AE: 'United Arab Emirates', GB: 'United Kingdom', US: 'United States',
  UY: 'Uruguay', UZ: 'Uzbekistan', VU: 'Vanuatu', VE: 'Venezuela',
  VN: 'Vietnam', YE: 'Yemen', ZM: 'Zambia', ZW: 'Zimbabwe',
  XX: 'Unknown',
};

function isoToCountryName(code: string): string {
  return ISO_COUNTRY_NAMES[code.toUpperCase()] || code;
}

interface Order {
  id: string;
  email: string;
  total_amount: number;
  status: string;
  fulfillment_status: string;
  created_at: string;
  shipping_address: any;
  mockup_url?: string;
  artwork_url?: string;
  printify_order_id?: string;
  printify_orders?: any;
}

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  completedOrders: number;
  processingOrders: number;
  paidOrders: number;
  revenueByDay: Array<{ date: string; revenue: number; orders: number }>;
  ordersByStatus: Array<{ name: string; value: number }>;
}

interface TrafficAnalytics {
  totalPageViews: number;
  uniqueVisitors: number;
  totalSessions: number;
  averageSessionDuration: number;
  bounceRate: number;
  engagementRate: number;
  pagesPerSession: number;
  topPages: Array<{ page: string; views: number }>;
  deviceBreakdown: Array<{ name: string; value: number }>;
  browserBreakdown: Array<{ name: string; value: number }>;
  countryBreakdown: Array<{ name: string; value: number }>;
  osBreakdown: Array<{ name: string; value: number }>;
  trafficSources: Array<{ name: string; value: number }>;
  dailyBreakdown: Array<{ date: string; visitors: number; sessions: number; pageViews: number }>;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [trafficAnalytics, setTrafficAnalytics] = useState<TrafficAnalytics | null>(null);
  const [dateRange, setDateRange] = useState<string>("30");
  const [trafficDateRange, setTrafficDateRange] = useState<string>("30");
  const [trafficLoading, setTrafficLoading] = useState(false);
  const [trafficError, setTrafficError] = useState<string | null>(null);

  useEffect(() => {
    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchOrders();
    }
  }, [isAdmin]);

  useEffect(() => {
    filterOrders();
  }, [orders, statusFilter, searchQuery]);

  useEffect(() => {
    if (orders.length > 0) {
      calculateAnalytics();
    }
  }, [orders, dateRange]);

  useEffect(() => {
    if (isAdmin) {
      fetchTrafficAnalytics();
    }
  }, [isAdmin, trafficDateRange]);

  const fetchTrafficAnalytics = async () => {
    try {
      setTrafficLoading(true);
      setTrafficError(null);

      const daysAgo = parseInt(trafficDateRange);
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - daysAgo);

      // Format dates as YYYY-MM-DD for GA4 API
      const formatDate = (d: Date) => d.toISOString().slice(0, 10);

      const { data, error } = await supabase.functions.invoke('ga4-analytics', {
        body: {
          startDate: formatDate(startDate),
          endDate: formatDate(endDate),
        },
      });

      if (error) throw error;

      if (!data?.success) {
        throw new Error(data?.error || 'Failed to fetch GA4 data');
      }

      const a = data.analytics;
      setTrafficAnalytics({
        totalPageViews: a.totalPageViews,
        uniqueVisitors: a.uniqueVisitors,
        totalSessions: a.totalSessions,
        averageSessionDuration: a.averageSessionDuration,
        bounceRate: a.bounceRate,
        engagementRate: a.engagementRate,
        pagesPerSession: a.pagesPerSession,
        topPages: a.topPages,
        deviceBreakdown: a.deviceBreakdown,
        browserBreakdown: a.browserBreakdown,
        countryBreakdown: a.countryBreakdown,
        osBreakdown: a.osBreakdown,
        trafficSources: a.trafficSources,
        dailyBreakdown: a.dailyBreakdown,
      });
    } catch (error: any) {
      console.error('Error fetching GA4 traffic analytics:', error);
      const msg = error?.message || 'Failed to load traffic analytics';
      setTrafficError(msg);
      toast.error(msg);
    } finally {
      setTrafficLoading(false);
    }
  };

  const checkAdminAccess = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("Please log in to access admin dashboard");
        navigate("/admin");
        return;
      }

      const { data: roles } = await (supabase as any)
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (!roles) {
        toast.error("Access denied: Admin privileges required");
        navigate("/");
        return;
      }

      setIsAdmin(true);
    } catch (error) {
      console.error("Admin check error:", error);
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*, printify_orders(*)")
        .in("status", ["paid", "processing", "completed", "shipped", "delivered", "canceled"])
        .order("created_at", { ascending: false });

      if (error) throw error;
      setOrders((data as any) || []);
    } catch (error: any) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    }
  };

  const syncPrintifyOrders = async () => {
    try {
      setIsSyncing(true);
      toast.info("Syncing Printify orders...");
      const { data, error } = await supabase.functions.invoke('sync-printify-orders', {
        method: 'POST'
      });

      if (error) throw error;
      
      toast.success(data?.message || "Printify orders fully synced!");
      await fetchOrders(); // Refetch after updating
    } catch (error: any) {
      console.error("Error syncing printify:", error);
      toast.error("Failed to sync Printify orders");
    } finally {
      setIsSyncing(false);
    }
  };

  const calculateAnalytics = () => {
    const daysAgo = parseInt(dateRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysAgo);

    const recentOrders = orders.filter(
      (order) => new Date(order.created_at) >= cutoffDate
    );

    const totalRevenue = recentOrders.reduce(
      (sum, order) => sum + Number(order.total_amount),
      0
    );

    const completedOrders = recentOrders.filter(
      (o) => o.status === "completed" || o.status === "delivered"
    ).length;
    const processingOrders = recentOrders.filter(
      (o) => o.status === "processing" || o.status === "shipped"
    ).length;
    const paidOrders = recentOrders.filter(
      (o) => o.status === "paid"
    ).length;

    // Revenue by day
    const revenueByDay: { [key: string]: { revenue: number; orders: number } } = {};
    recentOrders.forEach((order) => {
      const date = new Date(order.created_at).toLocaleDateString();
      if (!revenueByDay[date]) {
        revenueByDay[date] = { revenue: 0, orders: 0 };
      }
      revenueByDay[date].revenue += Number(order.total_amount);
      revenueByDay[date].orders += 1;
    });

    const revenueByDayArray = Object.entries(revenueByDay)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14); // Last 14 days for cleaner chart

    const ordersByStatus = [
      { name: "Completed", value: completedOrders },
      { name: "Processing", value: processingOrders },
      { name: "Paid/New", value: paidOrders },
    ];

    setAnalytics({
      totalRevenue,
      totalOrders: recentOrders.length,
      averageOrderValue: recentOrders.length > 0 ? totalRevenue / recentOrders.length : 0,
      completedOrders,
      processingOrders,
      paidOrders,
      revenueByDay: revenueByDayArray,
      ordersByStatus,
    });
  };

  const filterOrders = () => {
    let filtered = orders;

    if (statusFilter !== "all") {
      if (statusFilter === "completed") {
        filtered = filtered.filter(
          (order) => order.status === "completed" || order.status === "delivered"
        );
      } else {
        filtered = filtered.filter((order) => order.status === statusFilter);
      }
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (order) =>
          order.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          order.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  };

  const exportToCSV = () => {
    const headers = ["Order ID", "Email", "Total Amount", "Status", "Fulfillment Status", "Created At"];
    const csvData = filteredOrders.map((order) => [
      order.id,
      order.email,
      order.total_amount,
      order.status,
      order.fulfillment_status,
      new Date(order.created_at).toLocaleString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders_${new Date().toISOString()}.csv`;
    a.click();
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      paid: "default",
      processing: "secondary",
      shipped: "default",
      delivered: "default",
      completed: "default",
      canceled: "destructive",
    };

    return (
      <Badge 
        variant={variants[status] || "default"}
        className={status === "paid" ? "bg-emerald-500 hover:bg-emerald-600" : ""}
      >
        {status}
      </Badge>
    );
  };

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container px-4 py-8">
        <div className="space-y-8">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-4xl font-black tracking-tighter">Admin Dashboard</h1>
              <p className="text-muted-foreground mt-2">
                Analytics and order management for Snarky Humans
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                onClick={syncPrintifyOrders} 
                disabled={isSyncing}
                className="border-blue-500/20 hover:bg-blue-500/10 hover:text-blue-500 text-foreground transition-all"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? "animate-spin" : ""}`} />
                {isSyncing ? "Syncing..." : "Sync Printify"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-red-500/20 hover:bg-red-500/10 hover:text-red-500 text-foreground transition-all">
                    <Settings className="h-4 w-4 mr-2" />
                    Manage Store
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Store Content</DropdownMenuLabel>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/product-management")}>
                    <Package className="mr-2 h-4 w-4" /> Products
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/admin/blog")}>
                    <FileText className="mr-2 h-4 w-4" /> Website SEAL
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/admin/faq")}>
                    <HelpCircle className="mr-2 h-4 w-4" /> FAQ
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => {
                    const tabEl = document.querySelector('[data-state][value="featured"]') as HTMLElement;
                    tabEl?.click();
                  }}>
                    <CalendarDays className="mr-2 h-4 w-4" /> Featured Schedule
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuLabel>Integrations</DropdownMenuLabel>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/printify-admin")}>
                    <Warehouse className="mr-2 h-4 w-4" /> Printify
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/teeinblue-admin")}>
                    <ShoppingBag className="mr-2 h-4 w-4" /> Teeinblue
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <Tabs defaultValue="analytics" className="space-y-6">
            <TabsList>
              <TabsTrigger value="analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="traffic">
                <TrendingUp className="h-4 w-4 mr-2" />
                Traffic
              </TabsTrigger>
              <TabsTrigger value="orders">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Orders
              </TabsTrigger>
              <TabsTrigger value="featured">
                <CalendarDays className="h-4 w-4 mr-2" />
                Featured
              </TabsTrigger>
            </TabsList>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              {/* Date Range Selector */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Date Range
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">Last 7 days</SelectItem>
                      <SelectItem value="30">Last 30 days</SelectItem>
                      <SelectItem value="90">Last 90 days</SelectItem>
                      <SelectItem value="365">Last year</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              {/* Key Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${analytics?.totalRevenue.toFixed(2) || "0.00"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Last {dateRange} days
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {analytics?.totalOrders || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {analytics?.completedOrders || 0} completed
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${analytics?.averageOrderValue.toFixed(2) || "0.00"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Per order
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Processing Orders</CardTitle>
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {analytics?.processingOrders || 0}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Being fulfilled
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Trend</CardTitle>
                    <CardDescription>Daily revenue over the last 14 days</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analytics?.revenueByDay || []}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="date" 
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <YAxis 
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="revenue" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          name="Revenue ($)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Orders by Status */}
                <Card>
                  <CardHeader>
                    <CardTitle>Orders by Status</CardTitle>
                    <CardDescription>Distribution of order statuses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analytics?.ordersByStatus || []}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {analytics?.ordersByStatus.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Order Volume */}
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Order Volume</CardTitle>
                    <CardDescription>Number of orders per day</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analytics?.revenueByDay || []}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="date" 
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <YAxis 
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                        <Bar 
                          dataKey="orders" 
                          fill="hsl(var(--primary))" 
                          name="Orders"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Traffic Analytics Tab — powered by GA4 Data API */}
            <TabsContent value="traffic" className="space-y-6">
              {/* Date Range + Source Badge */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <Card className="w-full sm:w-auto">
                  <CardContent className="flex items-center gap-3 py-3 px-4">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <Select value={trafficDateRange} onValueChange={setTrafficDateRange}>
                      <SelectTrigger className="w-[180px] border-0 bg-transparent p-0 h-auto font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="14">Last 14 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                        <SelectItem value="180">Last 6 months</SelectItem>
                        <SelectItem value="365">Last year</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>
                <Badge variant="outline" className="text-xs border-emerald-500/40 text-emerald-500 gap-1.5 py-1 px-2.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Source: Google Analytics 4
                </Badge>
              </div>

              {/* Loading / Error states */}
              {trafficLoading && (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <span className="ml-3 text-muted-foreground">Loading GA4 data…</span>
                </div>
              )}

              {trafficError && !trafficLoading && (
                <Card className="border-red-500/30">
                  <CardContent className="py-6">
                    <div className="flex items-center gap-3 text-red-400">
                      <AlertCircle className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="font-medium">Failed to load GA4 traffic data</p>
                        <p className="text-sm text-muted-foreground mt-1">{trafficError}</p>
                      </div>
                      <Button variant="outline" size="sm" className="ml-auto" onClick={fetchTrafficAnalytics}>Retry</Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {!trafficLoading && !trafficError && (
              <>
              {/* Key Traffic Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <TrendingUp className="h-4 w-4" />
                      Page Views
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{trafficAnalytics?.totalPageViews?.toLocaleString() || 0}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4" />
                      Active Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{trafficAnalytics?.uniqueVisitors?.toLocaleString() || 0}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <BarChart3 className="h-4 w-4" />
                      Sessions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{trafficAnalytics?.totalSessions?.toLocaleString() || 0}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      Avg Session
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">
                      {(() => {
                        const s = trafficAnalytics?.averageSessionDuration || 0;
                        if (s === 0) return '—';
                        const m = Math.floor(s / 60);
                        const sec = s % 60;
                        return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
                      })()}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Daily Traffic Trend */}
              {trafficAnalytics?.dailyBreakdown && trafficAnalytics.dailyBreakdown.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Traffic Trend</CardTitle>
                    <CardDescription>Visitors, sessions & page views over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={trafficAnalytics.dailyBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="date"
                          className="text-xs"
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                          tickFormatter={(v) => {
                            const d = new Date(v + 'T00:00:00');
                            return `${d.getMonth() + 1}/${d.getDate()}`;
                          }}
                        />
                        <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="visitors" stroke="hsl(var(--chart-1))" strokeWidth={2} name="Active Users" dot={false} />
                        <Line type="monotone" dataKey="sessions" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Sessions" dot={false} />
                        <Line type="monotone" dataKey="pageViews" stroke="hsl(var(--chart-3))" strokeWidth={2} name="Page Views" dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Device Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Device Breakdown</CardTitle>
                    <CardDescription>Traffic by device type</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={trafficAnalytics?.deviceBreakdown || []}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="hsl(var(--primary))"
                          dataKey="value"
                        >
                          {trafficAnalytics?.deviceBreakdown?.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Browser Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Browser Breakdown</CardTitle>
                    <CardDescription>Traffic by browser</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={trafficAnalytics?.browserBreakdown || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
                        <YAxis stroke="hsl(var(--muted-foreground))" />
                        <Tooltip />
                        <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* OS Breakdown & Traffic Sources */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* OS Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>OS Breakdown</CardTitle>
                    <CardDescription>Traffic by operating system</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {trafficAnalytics?.osBreakdown && trafficAnalytics.osBreakdown.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={trafficAnalytics.osBreakdown}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="hsl(var(--primary))"
                            dataKey="value"
                          >
                            {trafficAnalytics.osBreakdown.map((_, index) => (
                              <Cell key={`os-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-sm text-muted-foreground">No OS data yet</p>
                    )}
                  </CardContent>
                </Card>

                {/* Traffic Sources */}
                <Card>
                  <CardHeader>
                    <CardTitle>Traffic Sources</CardTitle>
                    <CardDescription>How visitors find your site</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {trafficAnalytics?.trafficSources && trafficAnalytics.trafficSources.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={trafficAnalytics.trafficSources}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="hsl(var(--primary))"
                            dataKey="value"
                          >
                            {trafficAnalytics.trafficSources.map((_, index) => (
                              <Cell key={`src-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-sm text-muted-foreground">No traffic source data yet</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Country Breakdown */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Top Countries</CardTitle>
                  <CardDescription>Geographic distribution of sessions</CardDescription>
                </CardHeader>
                <CardContent>
                  {trafficAnalytics?.countryBreakdown && trafficAnalytics.countryBreakdown.length > 0 ? (
                    <div className="space-y-3">
                      {(() => {
                        const maxVal = trafficAnalytics.countryBreakdown[0]?.value || 1;
                        return trafficAnalytics.countryBreakdown.map((entry, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground w-4 text-right">{index + 1}</span>
                            <span className="text-sm font-medium w-40 shrink-0 truncate">{entry.name}</span>
                            <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                              <div
                                className="h-2 rounded-full bg-[hsl(var(--chart-3))]"
                                style={{ width: `${Math.round((entry.value / maxVal) * 100)}%` }}
                              />
                            </div>
                            <Badge variant="secondary" className="shrink-0">{entry.value}</Badge>
                          </div>
                        ));
                      })()}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No country data yet</p>
                  )}
                </CardContent>
              </Card>

              {/* Top Pages & Engagement Metrics */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Pages */}
                <Card>
                  <CardHeader>
                    <CardTitle>Top Pages</CardTitle>
                    <CardDescription>Most visited pages</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {trafficAnalytics?.topPages?.slice(0, 5).map((page, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-sm font-medium truncate">{page.page}</span>
                          <Badge variant="secondary">{page.views} views</Badge>
                        </div>
                      ))}
                      {(!trafficAnalytics?.topPages || trafficAnalytics.topPages.length === 0) && (
                        <p className="text-sm text-muted-foreground">No page view data yet</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Engagement Metrics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Engagement Metrics</CardTitle>
                    <CardDescription>GA4 engagement data</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Engagement Rate</span>
                      <Badge variant="secondary">{trafficAnalytics?.engagementRate || 0}%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Bounce Rate</span>
                      <Badge variant="secondary">{trafficAnalytics?.bounceRate || 0}%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Pages per Session</span>
                      <Badge variant="secondary">
                        {trafficAnalytics?.pagesPerSession?.toFixed(1) || '0'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Avg Session Duration</span>
                      <Badge variant="secondary">
                        {(() => {
                          const s = trafficAnalytics?.averageSessionDuration || 0;
                          if (s === 0) return '—';
                          const m = Math.floor(s / 60);
                          const sec = s % 60;
                          return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
                        })()}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
              </>
              )}
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-6">
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{orders.length}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Completed</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-green-600">
                      {orders.filter((o) => o.status === "completed" || o.status === "delivered").length}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Processing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-blue-600">
                      {orders.filter((o) => o.status === "processing").length}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium">Paid (New)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold text-emerald-600">
                      {orders.filter((o) => o.status === "paid").length}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Filters and Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Order Management</CardTitle>
                  <CardDescription>
                    Search, filter, and export your orders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by email or order ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full md:w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Orders</SelectItem>
                        <SelectItem value="paid">Paid (New)</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="completed">Completed / Delivered</SelectItem>
                        <SelectItem value="canceled">Canceled</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button onClick={exportToCSV} variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Export CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Orders Table */}
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Fulfillment</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredOrders.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                              No orders found
                            </TableCell>
                          </TableRow>
                        ) : (
                          filteredOrders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell className="font-mono text-xs">
                                {order.id.slice(0, 8)}...
                              </TableCell>
                              <TableCell>{order.email}</TableCell>
                              <TableCell>${Number(order.total_amount).toFixed(2)}</TableCell>
                              <TableCell>{getStatusBadge(order.status)}</TableCell>
                              <TableCell>
                                {(() => {
                                  const pData = Array.isArray(order.printify_orders) 
                                    ? order.printify_orders[0] 
                                    : order.printify_orders;
                                  
                                  return pData?.printify_status ? (
                                    pData.tracking_url ? (
                                      <a href={pData.tracking_url} target="_blank" rel="noreferrer" className="hover:underline text-blue-600">
                                        <Badge variant="outline" className="capitalize bg-blue-50 border-blue-200">
                                          {pData.printify_status}
                                        </Badge>
                                      </a>
                                    ) : (
                                      <Badge variant="outline" className="capitalize">
                                        {pData.printify_status}
                                      </Badge>
                                    )
                                  ) : order.fulfillment_status && order.fulfillment_status !== "pending" ? (
                                    <Badge variant="outline" className="capitalize">{order.fulfillment_status}</Badge>
                                  ) : pData?.printify_order_id ? (
                                    <Badge variant="outline" className="capitalize text-blue-600 border-blue-200">
                                      Submitted to Printify
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50/50">
                                      Not sent to Printify
                                    </Badge>
                                  );
                                })()}
                              </TableCell>
                              <TableCell>
                                {new Date(order.created_at).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => navigate(`/order-tracking/${order.id}`)}
                                >
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Featured Schedule Tab */}
            <TabsContent value="featured" className="space-y-6">
              <AdminFeaturedSchedule />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
