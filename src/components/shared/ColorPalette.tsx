import styles from './ColorPalette.module.css';

const EMPLOYEE_COLORS = [
  '#3B82F6', '#10B981', '#EF4444', '#8B5CF6', '#F59E0B',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
  '#14B8A6', '#E11D48', '#A855F7', '#0EA5E9', '#D946EF',
  '#22C55E', '#FB923C',
];

const ROLE_COLORS = [
  '#3B82F6', '#10B981', '#EF4444', '#8B5CF6', '#F59E0B',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
  '#14B8A6', '#E11D48',
];

interface ColorPaletteProps {
  value: string;
  onChange: (color: string) => void;
  variant?: 'employee' | 'role';
}

export function ColorPalette({ value, onChange, variant = 'employee' }: ColorPaletteProps) {
  const colors = variant === 'role' ? ROLE_COLORS : EMPLOYEE_COLORS;

  return (
    <div className={styles.palette}>
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          className={`${styles.swatch} ${value === color ? styles.swatchSelected : ''}`}
          style={{ background: color }}
          onClick={() => onChange(color)}
          title={color}
        />
      ))}
    </div>
  );
}

export function getRandomColor(variant: 'employee' | 'role' = 'employee'): string {
  const colors = variant === 'role' ? ROLE_COLORS : EMPLOYEE_COLORS;
  return colors[Math.floor(Math.random() * colors.length)];
}
