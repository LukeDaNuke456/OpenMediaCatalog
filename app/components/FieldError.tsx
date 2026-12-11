/** Inline validation message under a form field. */
export function FieldError({ message }: { message?: string }) {
  return message ? <p className="label text-error">{message}</p> : null;
}
