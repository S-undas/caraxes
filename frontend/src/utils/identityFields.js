import {
  Mail,
  Phone,
  MapPin,
  Hash,
  Calendar,
  Building2,
  Globe,
  FileText,
  Car,
} from "lucide-react";

export const FIELD_TYPES = [
  { label: "Email", placeholder: "Enter email address", icon: Mail },
  { label: "Phone", placeholder: "Enter phone number", icon: Phone },
  {
    label: "Address",
    placeholder: "Street, city, country",
    icon: MapPin,
    multiline: true,
  },
  {
    label: "Passport Number",
    placeholder: "Enter passport number",
    icon: FileText,
  },
  { label: "National ID / CNIC", placeholder: "Enter ID number", icon: Hash },
  { label: "Driver's License", placeholder: "Enter license number", icon: Car },
  { label: "Tax ID", placeholder: "Enter tax ID", icon: Hash },
  { label: "Date of Birth", placeholder: "DD/MM/YYYY", icon: Calendar },
  { label: "Company", placeholder: "Enter company name", icon: Building2 },
  { label: "Website", placeholder: "https://", icon: Globe },
];

export const DEFAULT_FIELDS = ["Email", "Phone", "Address"];

export function getFieldType(label) {
  return (
    FIELD_TYPES.find((t) => t.label === label) || {
      label,
      placeholder: `Enter ${label}`,
      icon: FileText,
    }
  );
}

export function fieldsFromIdentity(identity) {
  if (!identity) return DEFAULT_FIELDS.map((label) => ({ label, value: "" }));
  return [
    {
      label: identity.field2_label || "Email",
      value: identity.field2_value || "",
    },
    {
      label: identity.field3_label || "Phone",
      value: identity.field3_value || "",
    },
    {
      label: identity.field4_label || "Address",
      value: identity.field4_value || "",
    },
  ];
}
