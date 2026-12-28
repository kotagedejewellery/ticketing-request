import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  helper?: string;
  required?: boolean;
  type?: "date" | "text" | "url";
  placeholder?: string;
  list?: string;
};

function Field({ id, label, error, helper, required, children }: Pick<FieldProps, "id" | "label" | "error" | "helper" | "required"> & { children: ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label} {required ? null : <span className="font-normal text-muted-foreground">(opsional)</span>}</Label>
      {children}
      {error ? <p id={`${id}-error`} className="text-sm leading-5 font-medium text-destructive" role="alert">{error}</p> : null}
      {!error && helper ? <p id={`${id}-helper`} className="text-sm leading-5 text-muted-foreground">{helper}</p> : null}
    </div>
  );
}

function getControlProps({ id, error, helper, required }: Pick<FieldProps, "id" | "error" | "helper" | "required">) {
  return {
    id,
    "aria-describedby": error ? `${id}-error` : helper ? `${id}-helper` : undefined,
    "aria-invalid": Boolean(error),
    "aria-required": required,
  };
}

export function TextField({ value, onChange, type = "text", placeholder, list, ...field }: FieldProps) {
  return (
    <Field {...field}>
      <Input {...getControlProps(field)} list={list} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} type={type} value={value} className="h-12" />
    </Field>
  );
}

export function TextAreaField({ value, onChange, placeholder, ...field }: Omit<FieldProps, "type" | "list">) {
  return (
    <Field {...field}>
      <Textarea {...getControlProps(field)} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} value={value} />
    </Field>
  );
}

export function NativeSelectField({ value, onChange, options, ...field }: Omit<FieldProps, "type" | "list" | "placeholder"> & { options: readonly string[] }) {
  return (
    <Field {...field}>
      <NativeSelect {...getControlProps(field)} onChange={(event) => onChange(event.target.value)} value={value} className="h-12">
        <option value="">Pilih salah satu</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </NativeSelect>
    </Field>
  );
}
