import { useState } from "react";

// Holds form values and handles sending, so that each form does not repeat it.
export function useForm(initialValues, onSubmit) {
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); // stops the browser from reloading the page
    setError(null);
    setSending(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err);
    } finally {
      setSending(false);
    }
  }

  // Everything one input needs. Usage: <Field label="Email" {...field("email")} />
  const field = (name) => ({
    name,
    value: values[name],
    onChange: (event) => setValues((old) => ({ ...old, [name]: event.target.value })),
    error: error?.fields?.[name],
  });

  return { values, field, error, sending, handleSubmit };
}
