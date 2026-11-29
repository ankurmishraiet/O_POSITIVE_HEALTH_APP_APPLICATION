import { useState } from "react";

// fields: [{ name, label, type?, required? }]
export default function AddForm({ fields, onSubmit, submitLabel = "Add" }) {
  const empty = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [values, setValues] = useState(empty);
  const [busy, setBusy] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...values };
      fields.forEach((f) => {
        if (f.type === "number") body[f.name] = Number(values[f.name]) || 0;
      });
      await onSubmit(body);
      setValues(empty);
    } catch (err) {
      alert(err?.response?.data?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="grid-form" onSubmit={handle}>
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          <input
            type={f.type || "text"}
            step={f.type === "number" ? "any" : undefined}
            required={f.required}
            value={values[f.name]}
            onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
          />
        </label>
      ))}
      <button className="btn primary" disabled={busy}>
        {busy ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}