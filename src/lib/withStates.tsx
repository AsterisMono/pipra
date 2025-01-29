import type { ComponentType, ReactNode } from 'react';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

interface StatefulComponents<P> {
  Success: ComponentType<P>
  Pending?: ComponentType<P> | ReactNode
  Error?: ComponentType<P & { error: Error, reset: () => void }> | ReactNode
}

export function withStates<P extends object>({
  Success: SuccessComponent,
  Pending: PendingComponent = null,
  Error: ErrorComponent = null,
}: StatefulComponents<P>) {
  return function WithStatesWrapper(props: P) {
    let Component = <SuccessComponent {...props} />;

    if (PendingComponent !== null) {
      const Loading = typeof PendingComponent === 'function'
        ? <PendingComponent {...props} />
        : PendingComponent;
      Component = <Suspense fallback={Loading}>{Component}</Suspense>;
    }

    if (ErrorComponent !== null) {
      const Error = typeof ErrorComponent === 'function'
        ? ({ error, resetErrorBoundary }: { error: Error, resetErrorBoundary: () => void }) => (
            <ErrorComponent {...props} error={error} reset={resetErrorBoundary} />
          )
        : () => ErrorComponent;
      Component = <ErrorBoundary fallbackRender={Error}>{Component}</ErrorBoundary>;
    }

    return Component;
  };
}
