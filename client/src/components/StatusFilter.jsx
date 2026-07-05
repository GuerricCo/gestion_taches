const OPTIONS = [
  { value: 'all', label: 'Toutes' },
  { value: 'pending', label: 'En cours' },
  { value: 'done', label: 'Terminees' },
];

export default function StatusFilter({ value, onChange }) {
  return (
    <div className="status-filter" data-testid="status-filter">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.value === value ? 'active' : ''}
          onClick={() => onChange(option.value)}
          data-testid={`status-filter-${option.value}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
