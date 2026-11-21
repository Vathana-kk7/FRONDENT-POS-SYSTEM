import { useEffect, useState } from "react";
import useGetAllCustomer from "../../../customer/hook/useGetAllCustomer";

export default function useSaleCustomerPicker(onSelectCustomer) {
  const [customerSearch, setCustomerSearch] = useState("");
  const [debouncedCustomerSearch, setDebouncedCustomerSearch] = useState("");
  const [recentCustomers, setRecentCustomers] = useState([]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedCustomerSearch(customerSearch.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [customerSearch]);

  const {
    Customer: customers,
    isLoading: isCustomersLoading,
    isError: isCustomersError,
  } = useGetAllCustomer({
    page: 1,
    perPage: 20,
    search: debouncedCustomerSearch,
    status: "Active",
  });

  function selectCustomer(selected) {
    onSelectCustomer(selected);
    if (selected) {
      setRecentCustomers((entries) => [
        selected,
        ...entries.filter((entry) => entry.id !== selected.id),
      ].slice(0, 5));
    }
    setCustomerSearch("");
    setDebouncedCustomerSearch("");
  }

  const visibleCustomers = debouncedCustomerSearch
    ? customers
    : recentCustomers.length > 0 ? recentCustomers : customers;

  return {
    customerSearch,
    setCustomerSearch,
    visibleCustomers,
    isCustomersLoading,
    isCustomersError,
    hasSearch: Boolean(debouncedCustomerSearch),
    hasRecentCustomers: recentCustomers.length > 0,
    selectCustomer,
  };
}
