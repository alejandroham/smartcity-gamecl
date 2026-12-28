import { ALIAS } from '@sc/validation/rules';
import { TextField } from './ui';

export function AliasField({ value, onChange }: { value: string; onChange: (alias: string) => void }) {
  const hint = `Entre ${ALIAS.min} y ${ALIAS.max} letras, números, guiones o guiones bajos. No uses tu nombre real.`;
  return (
    <TextField
      label="Alias"
      hint={hint}
      title={hint}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      minLength={ALIAS.min}
      maxLength={ALIAS.max}
      pattern={ALIAS.pattern}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      required
    />
  );
}
