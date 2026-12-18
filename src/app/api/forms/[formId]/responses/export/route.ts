import * as XLSX from "xlsx";

import {
  buildResponseExportFileName,
  parseResponsesSearch,
} from "@/features/responses/filters";
import { buildResponsesCsv } from "@/features/responses/lib";
import { getResponsesForCsv } from "@/features/responses/queries";
import { getCurrentSession } from "@/lib/auth-server";

type ExportRouteContext = {
  params: Promise<{ formId: string }>;
};

/**
 * Descarga CSV, JSON o XLSX de las respuestas de un formulario. Solo el
 * propietario puede exportar; el formulario y la versión se resuelven en el servidor.
 */
export async function GET(
  request: Request,
  { params }: ExportRouteContext,
): Promise<Response> {
  const session = await getCurrentSession();

  if (!session) {
    return new Response("No autorizado", { status: 401 });
  }

  const { formId } = await params;
  const url = new URL(request.url);
  const search = parseResponsesSearch(
    Object.fromEntries(url.searchParams.entries()),
  );

  const data = await getResponsesForCsv(session.user.id, formId, search);

  if (!data) {
    return new Response("Formulario no encontrado", { status: 404 });
  }

  const format = url.searchParams.get("format");
  const fileName = buildResponseExportFileName(data.form.slug);

  if (format === "json") {
    return new Response(JSON.stringify(data.rows, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName.replace(/\.csv$/, ".json")}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (format === "xlsx") {
    const flatRows = data.rows.map((row) => {
      const answers =
        row.answers && typeof row.answers === "object" && !Array.isArray(row.answers)
          ? (row.answers as Record<string, unknown>)
          : {};
      return {
        id: row.id,
        version: row.version,
        submittedAt:
          row.submittedAt instanceof Date
            ? row.submittedAt.toISOString()
            : String(row.submittedAt),
        ...Object.fromEntries(
          Object.entries(answers).map(([k, v]) => [
            k,
            Array.isArray(v) ? v.join(", ") : v == null ? "" : String(v),
          ]),
        ),
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(flatRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Respuestas");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${fileName.replace(/\.csv$/, ".xlsx")}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const csv = buildResponsesCsv(data.rows);

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
