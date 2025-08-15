interface DetailViewProps {
  data: Record<string, any>;
  title?: string;
  excludeFields?: string[];
}

export function DetailView({ data, title, excludeFields = [] }: DetailViewProps) {
  const formatFieldName = (key: string): string => {
    // Convert camelCase or PascalCase to readable format
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) {
      return "N/A";
    }
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }
    if (typeof value === "number") {
      return value.toString();
    }
    return String(value);
  };

  const filteredEntries = Object.entries(data).filter(
    ([key]) => !excludeFields.includes(key)
  );

  return (
    <div className="space-y-4">
      {title && (
        <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredEntries.map(([key, value]) => (
          <div key={key} className="border-b border-gray-100 pb-2">
            <dt className="text-sm font-medium text-gray-500">
              {formatFieldName(key)}
            </dt>
            <dd className="mt-1 text-sm text-gray-900">
              {formatValue(value)}
            </dd>
          </div>
        ))}
      </div>
    </div>
  );
}