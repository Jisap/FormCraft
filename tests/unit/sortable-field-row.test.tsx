import { DndContext } from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SortableFieldRow } from "@/features/builder/components/sortable-field-row";
import { createField } from "@/features/builder/registry";

function renderRow() {
  const field = createField("text");
  const onSelect = vi.fn();
  const onRemove = vi.fn();

  render(
    <DndContext>
      <SortableContext items={[field.id]}>
        <ul>
          <SortableFieldRow
            field={field}
            selected={false}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        </ul>
      </SortableContext>
    </DndContext>,
  );

  return { field, onSelect, onRemove };
}

describe("sortable field row", () => {
  it("elimina el campo sin seleccionarlo", async () => {
    const user = userEvent.setup();
    const { field, onSelect, onRemove } = renderRow();

    await user.click(
      screen.getByRole("button", { name: `Eliminar ${field.label}` }),
    );

    expect(onRemove).toHaveBeenCalledWith(field.id);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("selecciona el campo al pulsar su etiqueta", async () => {
    const user = userEvent.setup();
    const { field, onSelect } = renderRow();

    await user.click(screen.getAllByText(field.label)[0]!);

    expect(onSelect).toHaveBeenCalledWith(field.id);
  });
});
