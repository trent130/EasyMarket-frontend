"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { customersApi, type Customer, type CustomerFilters } from "@/services/api/customersApi";
import { LoadingState } from "@/components/LoadingState";
import { AdminOnly } from "@/components/RoleGuard";
import { Users } from "lucide-react";
import { formatDateShort } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<CustomerFilters>({
    page: 1,
    per_page: 10,
    sort_by: "created_at",
    sort_order: "desc",
  });
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });
  // Incremented per request so a slow response for old filters cannot
  // overwrite the results of a newer one.
  const requestIdRef = useRef(0);

  useEffect(() => {
    setFilters((prev) =>
      (prev.search ?? "") === debouncedSearch
        ? prev
        : { ...prev, search: debouncedSearch, page: 1 }
    );
  }, [debouncedSearch]);

  const fetchCustomers = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setLoading(true);
      setError(null);
      // The admin users endpoint accepts user_type; request only buyers here.
      const response = await customersApi.getCustomers({
        ...filters,
        user_type: "customer",
      });
      if (requestId !== requestIdRef.current) return;
      setCustomers(response.data);
      setMeta(response.meta);
    } catch (err: unknown) {
      if (requestId !== requestIdRef.current) return;
      console.error("Failed to fetch customers:", err);
      setCustomers([]);
      setMeta({ current_page: 1, last_page: 1, per_page: filters.per_page ?? 10, total: 0 });
      setError("Customers could not be loaded. Check your connection and try again.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSort = (field: CustomerFilters["sort_by"]) => {
    setFilters((prev) => ({
      ...prev,
      sort_by: field,
      sort_order: prev.sort_by === field && prev.sort_order === "asc" ? "desc" : "asc",
      page: 1,
    }));
  };

  return (
    <AdminOnly>
    <div className="space-y-6">
      <div className="card-surface rounded-3xl p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Customers
        </div>
        <h2 className="mt-4 text-lg font-semibold text-foreground font-display">Customer directory</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Review and manage student buyers across your marketplace.
        </p>
      </div>

      <Card className="card-surface">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center gap-4">
            <Input
              id="customer-search"
              aria-label="Search customers"
              placeholder="Search customers..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="max-w-sm"
            />
          </div>

          {loading ? (
            <LoadingState variant="skeleton" count={6} aria-label="Loading customers" />
          ) : error ? (
            <ErrorState
              title="Unable to load customers"
              message={error}
              onRetry={() => void fetchCustomers()}
            />
          ) : (
            <>
              <div className="rounded-2xl border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead aria-sort={filters.sort_by === "name" ? (filters.sort_order === "asc" ? "ascending" : "descending") : "none"}>
                        <button
                          type="button"
                          className="inline-flex min-h-10 items-center rounded px-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => handleSort("name")}
                        >
                          Name
                          {filters.sort_by === "name" && <span className="ml-2" aria-hidden="true">{filters.sort_order === "asc" ? "↑" : "↓"}</span>}
                          <span className="sr-only">{filters.sort_by === "name" ? `, sorted ${filters.sort_order}ending` : ", sort"}</span>
                        </button>
                      </TableHead>
                      <TableHead aria-sort={filters.sort_by === "email" ? (filters.sort_order === "asc" ? "ascending" : "descending") : "none"}>
                        <button
                          type="button"
                          className="inline-flex min-h-10 items-center rounded px-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => handleSort("email")}
                        >
                          Email
                          {filters.sort_by === "email" && <span className="ml-2" aria-hidden="true">{filters.sort_order === "asc" ? "↑" : "↓"}</span>}
                          <span className="sr-only">{filters.sort_by === "email" ? `, sorted ${filters.sort_order}ending` : ", sort"}</span>
                        </button>
                      </TableHead>
                      <TableHead aria-sort={filters.sort_by === "total_orders" ? (filters.sort_order === "asc" ? "ascending" : "descending") : "none"}>
                        <button
                          type="button"
                          className="inline-flex min-h-10 items-center rounded px-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => handleSort("total_orders")}
                        >
                          Orders
                          {filters.sort_by === "total_orders" && <span className="ml-2" aria-hidden="true">{filters.sort_order === "asc" ? "↑" : "↓"}</span>}
                          <span className="sr-only">{filters.sort_by === "total_orders" ? `, sorted ${filters.sort_order}ending` : ", sort"}</span>
                        </button>
                      </TableHead>
                      <TableHead aria-sort={filters.sort_by === "total_spent" ? (filters.sort_order === "asc" ? "ascending" : "descending") : "none"}>
                        <button
                          type="button"
                          className="inline-flex min-h-10 items-center rounded px-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => handleSort("total_spent")}
                        >
                          Total Spent
                          {filters.sort_by === "total_spent" && <span className="ml-2" aria-hidden="true">{filters.sort_order === "asc" ? "↑" : "↓"}</span>}
                          <span className="sr-only">{filters.sort_by === "total_spent" ? `, sorted ${filters.sort_order}ending` : ", sort"}</span>
                        </button>
                      </TableHead>
                      <TableHead aria-sort={filters.sort_by === "created_at" ? (filters.sort_order === "asc" ? "ascending" : "descending") : "none"}>
                        <button
                          type="button"
                          className="inline-flex min-h-10 items-center rounded px-2 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          onClick={() => handleSort("created_at")}
                        >
                          Joined
                          {filters.sort_by === "created_at" && <span className="ml-2" aria-hidden="true">{filters.sort_order === "asc" ? "↑" : "↓"}</span>}
                          <span className="sr-only">{filters.sort_by === "created_at" ? `, sorted ${filters.sort_order}ending` : ", sort"}</span>
                        </button>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="p-0">
                          <EmptyState
                            icon={Users}
                            title="No customers found"
                            description="Customers will appear here once buyers create accounts."
                          />
                        </TableCell>
                      </TableRow>
                    )}
                    {customers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="font-medium">{customer.name}</div>
                        </TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>{customer.total_orders}</TableCell>
                        <TableCell>{`Ksh ${customer.total_spent.toLocaleString()}`}</TableCell>
                        <TableCell>{formatDateShort(customer.created_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-muted-foreground">
                  Showing {customers.length} of {meta.total} customers
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === 1}
                    onClick={() => setFilters({ ...filters, page: filters.page! - 1 })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={filters.page === meta.last_page}
                    onClick={() => setFilters({ ...filters, page: filters.page! + 1 })}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
    </AdminOnly>
  );
}
