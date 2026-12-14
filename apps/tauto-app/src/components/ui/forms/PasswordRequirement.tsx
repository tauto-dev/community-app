/**
 * Password requirement indicator component
 */

interface PasswordRequirementProps {
  meets: boolean;
  label: string;
}

export function PasswordRequirement({ meets, label }: PasswordRequirementProps) {
  return (
    <div className="flex items-center gap-2">
      <span className={`text-xs ${meets ? 'text-green-600 dark:text-green-400' : 'text-content-muted'}`}>
        {meets ? '✓' : '○'}
      </span>
      <span className={`text-xs ${meets ? 'text-green-600 dark:text-green-400' : 'text-content-secondary'}`}>
        {label}
      </span>
    </div>
  );
}
