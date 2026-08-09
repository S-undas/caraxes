export const NOTE_CATEGORIES = [
  { key: "personal", label: "Personal", color: "#8B5CF6" },
  { key: "work", label: "Work", color: "#4CAF50" },
  { key: "ideas", label: "Ideas", color: "#FFB300" },
  { key: "finance", label: "Finance", color: "#2E9AFE" },
  { key: "travel", label: "Travel", color: "#F06292" },
  { key: "other", label: "Other", color: "#7A7D85" },
];

export function getCategory(key) {
  return (
    NOTE_CATEGORIES.find((c) => c.key === key) ||
    NOTE_CATEGORIES[NOTE_CATEGORIES.length - 1]
  );
}
