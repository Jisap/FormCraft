import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentSession = vi.hoisted(() => vi.fn());
const getResponsesForCsv = vi.hoisted(() => vi.fn());

vi.mock("@/lib/auth-server", () => ({ getCurrentSession }));
vi.mock("@/features/responses/queries", () => ({ getResponsesForCsv }));

import { GET } from "@/app/api/forms/[formId]/responses/export/route";
import { formSchema } from "@/lib/validations/form-schema";

const schema = formSchema.parse({
  schemaVersion: 1,
  title: "Encuesta",
  pages: [
    {
      id: "p1",
      title: "Datos",
      fields: [{ id: "name", type: "text", label: "Nombre" }],
    },
  ],
});

const context = { params: Promise.resolve({ formId: "form_1" }) };

function request(query = "") {
  return new Request(
    `https://formcraft.test/api/forms/form_1/responses/export${query}`,
    { method: "GET" },
  );
}

describe("GET /api/forms/[formId]/responses/export", () => {
  beforeEach(() => {
    getCurrentSession.mockReset();
    getResponsesForCsv.mockReset();
  });

  it("rechaza peticiones sin sesión", async () => {
    getCurrentSession.mockResolvedValue(null);

    const response = await GET(request(), context);

    expect(response.status).toBe(401);
    expect(getResponsesForCsv).not.toHaveBeenCalled();
  });

  it("responde 404 si el formulario no pertenece al usuario", async () => {
    getCurrentSession.mockResolvedValue({ user: { id: "user_1" } });
    getResponsesForCsv.mockResolvedValue(null);

    const response = await GET(request(), context);

    expect(response.status).toBe(404);
  });

  it("devuelve un CSV descargable con los filtros aplicados", async () => {
    getCurrentSession.mockResolvedValue({ user: { id: "user_1" } });
    getResponsesForCsv.mockResolvedValue({
      form: { id: "form_1", title: "Encuesta", slug: "encuesta" },
      total: 1,
      rows: [
        {
          id: "response_1",
          submittedAt: new Date("2026-12-13T10:30:00.000Z"),
          version: 2,
          schema,
          answers: { name: "Ana" },
        },
      ],
    });

    const response = await GET(
      request("?versionId=version_2&from=2026-12-01"),
      context,
    );

    expect(getResponsesForCsv).toHaveBeenCalledWith("user_1", "form_1", {
      page: 1,
      versionId: "version_2",
      from: "2026-12-01",
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("text/csv");
    expect(response.headers.get("Content-Disposition")).toContain(
      "encuesta-respuestas.csv",
    );
    expect(await response.text()).toContain(
      "ID,Enviado el,Versión,Nombre",
    );
  });
});
