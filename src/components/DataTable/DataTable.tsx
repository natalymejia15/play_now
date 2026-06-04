import { Funnel } from "lucide-react";
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tooltip,
  TooltipTrigger,
} from "../ui";

import type { Props } from "@/interfaces";
import { useState, useEffect, useMemo } from "react";

export function DataTable<T extends object>({
  data,
  columns,
  visibleColumns,
  setVisibleColumns,
  search,
  setSearch,
  actions,
  keyExtractor,
  emptyMessage = "No hay datos registrados",
  searchPlaceholder = "Buscar...",
  primaryColumn,
}: Props<T>) {

  const toggleColumn = (key: string, value: boolean) =>
    setVisibleColumns((prev) => ({ ...prev, [key]: !!value }));

  const activeColumns = columns.filter((col) => visibleColumns[col.key]);

  const [page, setPage] = useState(1);
  const pageSize = 5;

  // ✅ FIX warning useEffect
  const safeData = useMemo(() => {
    return Array.isArray(data) ? data : [];
  }, [data]);

  const totalPages = Math.ceil(safeData.length / pageSize);

  useEffect(() => {
    setPage(1);
  }, [safeData]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages || 1);
    }
  }, [totalPages, page]);

  const paginatedData = safeData.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  // ✅ SIN any
  const getValue = (row: T, key: string): unknown => {
    if (!key) return undefined;

    if (Object.prototype.hasOwnProperty.call(row, key)) {
      return row[key as keyof T];
    }

    return key.split(".").reduce<unknown>((acc, part) => {
      if (acc === undefined || acc === null) return undefined;

      if (typeof acc === "object") {
        return (acc as Record<string, unknown>)[part];
      }

      return undefined;
    }, row);
  };

  return (
    <div className="border rounded-lg">

      <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <Input
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:max-w-sm"
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Funnel />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            {columns.map((col) => (
              <DropdownMenuCheckboxItem
                key={col.key}
                checked={visibleColumns[col.key]}
                onCheckedChange={(v) => toggleColumn(col.key, v)}
              >
                {col.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="hidden sm:block">
        <Table>

          <TableHeader>
            <TableRow>
              <TableHead>{primaryColumn.label}</TableHead>

              {activeColumns.map((col) => (
                <TableHead key={col.key}>{col.label}</TableHead>
              ))}

              {actions && (
                <TableHead className="text-right">Acciones</TableHead>
              )}
            </TableRow>
          </TableHeader>

          <TableBody>

            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={1 + activeColumns.length + (actions ? 1 : 0)}
                  className="text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((row, index) => (
                <TableRow key={keyExtractor ? keyExtractor(row) : index}>

                  <TableCell>
                    {primaryColumn.render
                      ? primaryColumn.render(row)
                      : String(getValue(row, primaryColumn.key) ?? "-")}
                  </TableCell>

                  {activeColumns.map((col) => (
                    <TableCell key={col.key}>
                      {col.render
                        ? col.render(row)
                        : String(getValue(row, col.key) ?? "-")}
                    </TableCell>
                  ))}

                  {actions && (
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {actions.map((action, i) => (
                          <Tooltip key={i}>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className={action.className}
                                onClick={() => action.onClick(row)}
                              >
                                {action.icon}
                              </Button>
                            </TooltipTrigger>
                          </Tooltip>
                        ))}
                      </div>
                    </TableCell>
                  )}

                </TableRow>
              ))
            )}

          </TableBody>
        </Table>
      </div>

      {/* Mobile cards view */}
      <div className="sm:hidden">
        {paginatedData.length === 0 ? (
          <div className="p-4 text-center text-muted-foreground">{emptyMessage}</div>
        ) : (
          <div className="space-y-3 p-3">
            {paginatedData.map((row, index) => {
              const rowKey = keyExtractor ? keyExtractor(row) : index;
              return (
                <div key={rowKey} className="border rounded-lg p-3 bg-white shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">{primaryColumn.label}</div>
                      <div className="text-base font-medium">{primaryColumn.render ? primaryColumn.render(row) : String(getValue(row, primaryColumn.key) ?? "-")}</div>

                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {activeColumns.map((col) => (
                          <div key={col.key} className="text-sm">
                            <div className="text-muted-foreground text-xs">{col.label}</div>
                            <div className="font-medium">{col.render ? col.render(row) : String(getValue(row, col.key) ?? "-")}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {actions && (
                      <div className="flex flex-col items-end gap-2">
                        {actions.map((action, i) => (
                          <Button key={i} variant="ghost" size="icon" className={action.className} onClick={() => action.onClick(row)}>
                            {action.icon}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between p-4 border-t">

        <span className="text-sm text-muted-foreground">
          Página {page} de {totalPages || 1}
        </span>

        <div className="flex gap-2">

          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages || totalPages === 0}
            onClick={() => setPage((p) => p + 1)}
          >
            Siguiente
          </Button>

        </div>

      </div>

    </div>
  );
}