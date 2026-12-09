import React from 'react';

/**
 * Every `src/**\/register.tsx` default-exports a React component that renders its own <Composition>.
 * Root discovers them at bundle time, so adding a composition never means editing this file.
 */
type RequireContext = {
  keys(): string[];
  (id: string): {default?: React.ComponentType};
};
const registerContext = (
  require as unknown as {
    context(dir: string, deep: boolean, filter: RegExp): RequireContext;
  }
).context('.', true, /\/register\.tsx$/);

const registrations = registerContext
  .keys()
  .sort()
  .map((key) => ({key, Register: registerContext(key).default}))
  .filter(
    (r): r is {key: string; Register: React.ComponentType} =>
      typeof r.Register === 'function',
  );

export const Root: React.FC = () => (
  <>
    {registrations.map(({key, Register}) => (
      <Register key={key} />
    ))}
  </>
);
