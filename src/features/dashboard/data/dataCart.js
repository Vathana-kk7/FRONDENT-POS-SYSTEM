import { DollarSign, FolderTree,  SquareArrowOutDownRight, SquareArrowUpRight } from "lucide-react";

export const DashboardCards = [
  {
    id: "total",
    title: "Total Categories",
    growth: "8.5%",
    color: "bg-blue-600",
    icon: FolderTree,
  },
  {
    id: 2,
    title: "Total Sales",
    growth: "5.2%",
    color: "bg-green-600",
    icon: SquareArrowUpRight,
  },
  {
    id: 3,
    title: "Total Customers",
    growth: "12%",
    color: "bg-purple-600",
    icon: SquareArrowOutDownRight,
  },
  {
    id: 4,
    title: "Total Products",
    growth: "15%",
    color: "bg-orange-500",
    icon: DollarSign,
  },
];