# Renderer

> Pendiente — Fase 3.

Recibe un `FormSchema` validado y genera la interfaz. Es independiente del
Builder y no importa Zustand. Se usa tanto en la previsualización como en la
página pública.

Responsabilidades: resolver el tipo de cada campo mediante el registro,
aplicar propiedades, validar, evaluar condiciones y gestionar el envío.

El renderer no confía en el JSON: siempre valida con `formSchema.parse`.
