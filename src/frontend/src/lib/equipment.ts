import type { EquipmentItem } from "../backend";

const CSV_HEADERS = [
  "Category",
  "Model",
  "Serial Number",
  "Condition",
  "Purchase Date",
  "Archived",
  "Notes",
];

function escapeCsvField(value: string): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Build a CSV of the station inventory for spreadsheet use. */
export function generateEquipmentCSV(items: EquipmentItem[]): string {
  const rows = [CSV_HEADERS.join(",")];
  for (const item of items) {
    rows.push(
      [
        escapeCsvField(item.category),
        escapeCsvField(item.model),
        escapeCsvField(item.serialNumber),
        escapeCsvField(item.condition),
        escapeCsvField(item.purchaseDate ?? ""),
        escapeCsvField(item.archived ? "Yes" : "No"),
        escapeCsvField(item.notes),
      ].join(","),
    );
  }
  return rows.join("\r\n");
}

/** Trigger a browser download of the inventory CSV. */
export function downloadEquipmentCSV(items: EquipmentItem[]): void {
  const csv = generateEquipmentCSV(items);
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hamshack-equipment-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
