'use client';

import { Progress, Group } from '@mantine/core';
import { PasswordRequirement } from '@/components/ui/forms/PasswordRequirement';
import { getPasswordStrength } from '@/lib/utils/helpers';
import { DEFAULT_PASSWORD_RULES, MIN_PASSWORD_LENGTH, type PasswordRule } from './passwordRules';

interface PasswordStrengthIndicatorProps {
  password: string;
  rules?: PasswordRule[];
  minLength?: number;
}

export function PasswordStrengthIndicator({
  password,
  rules = DEFAULT_PASSWORD_RULES,
  minLength = MIN_PASSWORD_LENGTH,
}: PasswordStrengthIndicatorProps) {
  const strength = getPasswordStrength(password, rules);
  const strengthColor = strength > 80 ? 'teal' : strength > 50 ? 'yellow' : 'red';

  const bars = Array(4)
    .fill(0)
    .map((_, index) => (
      <Progress
        styles={{ section: { transitionDuration: '100' } }}
        value={
          password.length > 0 && index === 0
            ? 100
            : strength >= ((index + 1) / 4) * 100
            ? 100
            : 0
        }
        color={strengthColor}
        key={index}
        size={4}
      />
    ));

  return (
    <>
      <Group gap={5} grow mt="xs" mb="md">
        {bars}
      </Group>
      <div className="mt-2 space-y-1 text-xs text-content-secondary">
        <PasswordRequirement
          label={`Has at least ${minLength} characters`}
          meets={password.length >= minLength}
        />
        {rules.map((rule) => (
          <PasswordRequirement
            key={rule.label}
            label={rule.label}
            meets={rule.re.test(password)}
          />
        ))}
      </div>
    </>
  );
}
