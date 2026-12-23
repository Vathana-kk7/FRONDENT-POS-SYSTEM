import { createBrowserRouter, Navigate } from "react-router-dom";
import PublicRoute from "./PublicRoute";
import PrivateRoute from "./PrivateRoute";
import PermissionRoute from "./PermissionRoute";

import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import LoginPage from "../features/auth/Login/page/Login";
import ForgotPasswordPage from "../features/auth/pages/ForgotPassword";
import ResetPasswordPage from "../features/auth/pages/ResetPassword";
import DashboardPage from "../features/dashboard/pages/Dashboard";
import GoogleCallback from "../features/auth/pages/GoogleCallback";
import ProfilePage from "../features/auth/pages/Profile";
import Product from "../features/product/pages/Product";
import Category from "../features/category/pages/Category";
import Setting from "../features/setting/pages/Setting";
import Customer from "../features/customer/page/Customer";
import SaleOrder from "../features/sale/SaleOrder/page/SaleOrder";
import Invoice from "../features/sale/Invoice/page/Invoice";
import InvoiceDetail from "../features/sale/Invoice/page/InvoiceDetail";
import Payment from "../features/sale/Payment/page/Payment";
import Return from "../features/sale/Return/page/Return";
import SalePos from "../features/sale/SalePos/page/SalePos";
import PendingOrders from "../features/sale/PendingOrders/page/PendingOrders";
import Supplier from "../features/Supplier/page/Supplier";
import PurchaseOrder from "../features/Purchase/PurchaseOrder/pages/PurchaseOrder";
import PurchaseReturn from "../features/Purchase/PurchaseReturn/pages/PurchaseReturn";
import GoodReceived from "../features/Purchase/GoodReceived/pages/GoodReceived";
import StockTransferHistory from "../features/StockTransfer/StockTransferHistory/pages/StockTransferHistory";
import StockTransfer from "../features/StockTransfer/StockTransfer/pages/StockTransfer";
import StockTransferRequest from "../features/StockTransfer/StockTransferRequest/pages/StockTransferRequest";
import Report from "../features/Report/pages/Report";
import AllUsers from "../features/Users/AllUsers/pages/AllUsers";
import Roles from "../features/Users/Roles/pages/Roles";
import Brand from "../features/brand/page/Brand";
import Inbox from "../features/notifications/pages/Inbox";

const protect = (path, page) => <PermissionRoute path={path}>{page}</PermissionRoute>;

export const router = createBrowserRouter([
  // 1. Public Routes ប្រើប្រាស់ AuthLayout
  {
    element: (
      <PublicRoute>
        <AuthLayout />
      </PublicRoute>
    ),
    children: [
      { path: "/", element: <LoginPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <Navigate to="/login" replace /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/reset-password", element: <ResetPasswordPage /> },
      // Google callback
      { path: "/auth/callback", element: <GoogleCallback /> },
      { path: "/auth/:provider/callback", element: <GoogleCallback /> },

    ],
  },

  // 2. Private Routes ប្រើប្រាស់ DashboardLayout និង PrivateRoute
  {
    element: (
      <PrivateRoute>
        <DashboardLayout />
      </PrivateRoute>
    ),
    children: [
      { path: "/profile", element: <ProfilePage /> },
      { path: "/inbox", element: <Inbox /> },
      { path: "/dashboard", element: protect("/dashboard", <DashboardPage />) },
      { path: "/product", element: protect("/product", <Product />) },
      { path: "/category", element: protect("/category", <Category />) },
      { path: "/customer", element: protect("/customer", <Customer />) },
      { path: "/setting", element: protect("/setting", <Setting />) },
      { path: "/saleorder", element: protect("/saleorder", <SaleOrder />) },
      { path: "/invoice/:id", element: protect("/invoice", <InvoiceDetail />) },
      { path: "/invoice", element: protect("/invoice", <Invoice />) },
      { path: "/payment", element: protect("/payment", <Payment />) },
      { path: "/return", element: protect("/return", <Return />) },
      { path: "/salepos", element: protect("/salepos", <SalePos />) },
      { path: "/pending-orders", element: protect("/pending-orders", <PendingOrders />) },
      { path: "/supplier", element: protect("/supplier", <Supplier />) },
      { path: "/purchaseorder", element: protect("/purchaseorder", <PurchaseOrder />) },
      { path: "/purchasereturn", element: protect("/purchasereturn", <PurchaseReturn />) },
      { path: "/goodreceived", element: protect("/goodreceived", <GoodReceived />) },
      { path: "/transferhistory", element: protect("/transferhistory", <StockTransferHistory />) },
      { path: "/stocktransfer", element: protect("/stocktransfer", <StockTransfer />) },
      { path: "/transferrequest", element: protect("/transferrequest", <StockTransferRequest />) },
      { path: "/reports", element: protect("/reports", <Report />) },
      { path: "/alluser", element: protect("/alluser", <AllUsers />) },
      { path: "/roles", element: protect("/roles", <Roles />) },
      { path: "/brand", element: protect("/brand", <Brand />) },

    ],
  },
]);