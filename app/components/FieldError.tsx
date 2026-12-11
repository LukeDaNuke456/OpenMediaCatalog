export function FieldError({ message }: { message?: string }) {
  return message ? <p className="label text-error">{message}</p> : null;
}
