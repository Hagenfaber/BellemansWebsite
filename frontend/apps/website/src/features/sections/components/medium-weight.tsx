import type { PropsWithChildren } from 'react';

/** Renders Markdown **bold** in the wiki introduction with the lighter weight the design uses there. */
export const MediumWeight = ({ children }: PropsWithChildren) => <span className="font-medium">{children}</span>;
