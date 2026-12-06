import { Minus, Plus, RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

interface ProjectPlaygroundProps {
  projectId: string;
  reducedMotion: boolean;
}

export function GradeCalculator() {
  const [grades, setGrades] = useState([92, 87, 95]);
  const valid = grades.every((grade) => Number.isFinite(grade) && grade >= 0 && grade <= 100);
  const average = valid
    ? grades.reduce((total, grade) => total + grade, 0) / grades.length
    : null;

  return (
    <div className="project-playground">
      <div className="project-playground__heading">
        <div>
          <span className="project-playground__label">Frontend demonstration</span>
          <h3>Sample grade calculator</h3>
        </div>
        <button
          type="button"
          className="project-playground__reset"
          onClick={() => setGrades([92, 87, 95])}
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset
        </button>
      </div>
      <p className="project-playground__note">
        Fictional values only. This demonstration does not use or modify a student database.
      </p>
      <div className="grade-calculator">
        {grades.map((grade, index) => (
          <label key={index}>
            <span>Grade {index + 1}</span>
            <input
              type="number"
              min="0"
              max="100"
              value={grade}
              onChange={(event) => {
                const next = [...grades];
                next[index] = event.target.value === '' ? Number.NaN : Number(event.target.value);
                setGrades(next);
              }}
              aria-invalid={!valid}
            />
          </label>
        ))}
      </div>
      <div className={`grade-calculator__result${valid ? '' : ' is-invalid'}`} aria-live="polite">
        <span>Average</span>
        <strong>{valid && average !== null ? `${average.toFixed(1)}%` : 'Enter values from 0 to 100'}</strong>
      </div>
    </div>
  );
}

const INVENTORY = [
  { id: 'keyboard', name: 'Mechanical keyboard', stock: 7 },
  { id: 'mouse', name: 'Wireless mouse', stock: 3 },
  { id: 'monitor', name: '24-inch monitor', stock: 12 },
  { id: 'cable', name: 'USB-C cable', stock: 2 },
];

export function InventoryDemo() {
  const [query, setQuery] = useState('');
  const [stock, setStock] = useState<Record<string, number>>(
    Object.fromEntries(INVENTORY.map((item) => [item.id, item.stock])),
  );
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return INVENTORY.filter((item) =>
      item.name.toLowerCase().includes(normalized),
    );
  }, [query]);

  const adjust = (id: string, amount: number) => {
    setStock((current) => ({
      ...current,
      [id]: Math.max(0, (current[id] ?? 0) + amount),
    }));
  };

  return (
    <div className="project-playground">
      <div className="project-playground__heading">
        <div>
          <span className="project-playground__label">Local demonstration</span>
          <h3>Fictional inventory</h3>
        </div>
      </div>
      <p className="project-playground__note">
        Sample products and quantities stay in this browser session only.
      </p>
      <label className="inventory-search">
        <Search size={15} strokeWidth={1.8} aria-hidden="true" />
        <span className="sr-only">Search inventory</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products"
        />
      </label>
      <ul className="inventory-list">
        {filtered.map((item) => {
          const quantity = stock[item.id] ?? 0;
          return (
            <li key={item.id}>
              <div>
                <span className="inventory-list__name">{item.name}</span>
                {quantity <= 3 && <span className="inventory-list__low">Low stock</span>}
              </div>
              <div className="inventory-adjuster">
                <button type="button" onClick={() => adjust(item.id, -1)} aria-label={`Decrease ${item.name}`}>
                  <Minus size={14} aria-hidden="true" />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" onClick={() => adjust(item.id, 1)} aria-label={`Increase ${item.name}`}>
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ProjectPlayground({
  projectId,
}: ProjectPlaygroundProps) {
  if (projectId === 'student-grade-management') {
    return <GradeCalculator />;
  }
  if (projectId === 'inventory-management-system') {
    return <InventoryDemo />;
  }
  return null;
}
