import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import "../Style/appearance.css";
import App from "./App";
import { AuthProvider } from "../context/AuthContext";
import { AppearanceProvider } from "../context/AppearanceContext";
import { GeneralSettingsProvider } from "../context/GeneralSettingsContext";
import { ProductLayoutProvider } from "../context/ProductLayoutContext";
import { ProductProvider } from "../context/ProductContext";
import { CategoryProvider } from "../context/CategoryContext";
import { CategoryLayoutProvider } from "../context/CategoryLayoutContext";
import { DashboardLayoutProvider } from "../context/DashboardLayoutContext";
import { CustomerLayoutProvider } from "../context/CustomerLayoutContext";
import { CustomerProvider } from "../context/CustomerContext";
import { SaleOrderLayoutProvider } from "../context/SaleOrderLayoutContext";
import { SaleOrderProvider } from "../context/SaleOrderContext";
import { PurchaseOrderLayoutProvider } from "../context/PurchaseOrderlayoutContext";
import { GoodReceivedLayoutProvider } from "../context/GoodReceivedLayout";
import { PurchaseReturnLayoutProvider } from "../context/PurchaseReturnLayoutContext";
import { StockTransferLayoutProvider } from "../context/StockTransferLayoutContext";
import { StockTransferAllLayoutProvider } from "../context/StockTransferAllLayoutContext";
import { StockTransferHistoryLayoutProvider } from "../context/StockTransferHistoryLayoutContext";
import { UserAllLayoutProvider } from "../context/UserAllLayoutContext";
import { UserRolesLayoutProvider } from "../context/UserRolesLayoutContext";
import { SupplierLayoutProvider } from "../context/SupplierLayoutContext";
import { ReportLayoutProvider } from "../context/ReportLayoutContext";
import { BrandProvider } from "../context/BrandContext";
import { BrandLayoutProvider } from "../context/BrandLayoutContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PurchaseProvider } from "../context/PurchaseContext";


const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <StrictMode>
   <AuthProvider>
    <GeneralSettingsProvider>
     <AppearanceProvider>
    <ProductLayoutProvider>
      <CategoryLayoutProvider>
        <CustomerProvider>
          <DashboardLayoutProvider>
            <CustomerLayoutProvider>
              <SaleOrderLayoutProvider>
                <PurchaseOrderLayoutProvider>
                  <GoodReceivedLayoutProvider>
                    <PurchaseReturnLayoutProvider>
                      <StockTransferLayoutProvider>
                        <StockTransferAllLayoutProvider>
                          <StockTransferHistoryLayoutProvider>
                            <UserAllLayoutProvider>
                              <UserRolesLayoutProvider>
                                <PurchaseProvider>
                                  <SupplierLayoutProvider>
                                    <ReportLayoutProvider>
                                      <BrandLayoutProvider>
                                          <ProductProvider>
                                            <CategoryProvider>
                                              <BrandProvider>
                                                <SaleOrderProvider>
                                                  <QueryClientProvider client={queryClient}>
                                                    <App />
                                                  </QueryClientProvider>
                                                </SaleOrderProvider>
                                              </BrandProvider>
                                            </CategoryProvider>
                                          </ProductProvider>
                                      </BrandLayoutProvider>
                                    </ReportLayoutProvider>
                                  </SupplierLayoutProvider>
                                </PurchaseProvider>
                                
                              </UserRolesLayoutProvider>
                            </UserAllLayoutProvider>
                          </StockTransferHistoryLayoutProvider>
                        </StockTransferAllLayoutProvider>
                      </StockTransferLayoutProvider>
                    </PurchaseReturnLayoutProvider>
                  </GoodReceivedLayoutProvider>
                </PurchaseOrderLayoutProvider>
              </SaleOrderLayoutProvider>
            </CustomerLayoutProvider>
          </DashboardLayoutProvider>
        </CustomerProvider>
      </CategoryLayoutProvider>
     </ProductLayoutProvider>
     </AppearanceProvider>
    </GeneralSettingsProvider>
   </AuthProvider>
  </StrictMode>
);