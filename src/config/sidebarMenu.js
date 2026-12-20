import {
  ChartColumnIncreasing,
  CreditCard,
  FileText,
  FolderTree,
  HousePlus,
  LayoutDashboard,
  Package,
  Receipt,
  RotateCcw,
  Settings,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";

export const sidebarMenu = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
  { label: "Brand", path: "/brand", icon: Package, permission: "brands.view" },
  { label: "Products", path: "/product", icon: Package, permission: "products.view" },
  { label: "Categories", path: "/category", icon: FolderTree, permission: "categories.view" },
  { label: "Customer", path: "/customer", icon: Users, permission: "customers.view" },
  {
    label: "Sales",
    icon: TrendingUp,
    children: [
      { label: "Sale Pos", path: "/salepos", icon: Receipt, permission: "sales.create" },
      { label: "Sale Orders", path: "/saleorder", icon: ShoppingCart, permission: "sales.view" },
      { label: "Pending Orders", path: "/pending-orders", icon: Receipt, permission: "sales.view" },
      { label: "Invoices", path: "/invoice", icon: FileText, permission: "sales.view" },
      { label: "Payments", path: "/payment", icon: CreditCard, permission: "sales.view" },
      { label: "Returns", path: "/return", icon: RotateCcw, permission: "sales.view" },
    ],
  },
  {
    label: "Purchase",
    icon: ShoppingCart,
    children: [
      { label: "Purchase Orders", path: "/purchaseorder", icon: Receipt, permission: "purchases.view" },
      { label: "Goods Received", path: "/goodreceived", icon: Receipt, permission: "purchases.view" },
      { label: "Purchase Returns", path: "/purchasereturn", icon: FileText, permission: "purchases.view" },
    ],
  },
  {
    label: "Stock Transfer",
    icon: HousePlus,
    children: [
      { label: "Transfer Request", path: "/transferrequest", icon: Receipt, permission: "inventory.view" },
      { label: "Stock Transfer", path: "/stocktransfer", icon: Receipt, permission: "inventory.view" },
      { label: "Transfer History", path: "/transferhistory", icon: FileText, permission: "inventory.view" },
    ],
  },
  {
    label: "Users",
    icon: Users,
    children: [
      { label: "All Users", path: "/alluser", icon: Users, permission: "users.view" },
      { label: "Roles", path: "/roles", icon: Users, permission: "roles.view" },
    ],
  },
  { label: "Supplier", path: "/supplier", icon: Truck, permission: "suppliers.view" },
  { label: "Reports", path: "/reports", icon: ChartColumnIncreasing, permission: "reports.view" },
  { label: "Settings", path: "/setting", icon: Settings, permission: "settings.view" },
];
