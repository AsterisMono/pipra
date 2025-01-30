import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '~pipra/components/ui/alert-dialog';
import { P } from '~pipra/components/ui/typography';

import { geistMono } from '~pipra/lib/fonts';

export function ErrorDialog({ error }: { error: Error }) {
  return (
    <AlertDialog defaultOpen>
      <AlertDialogContent
        className="max-w-sm"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Error</AlertDialogTitle>
          <AlertDialogDescription>
            <P>Pipra player encountered an error:</P>
            <p className={`${geistMono.className} mb-2`}>{error.message}</p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Reset state and reload</AlertDialogCancel>
          <AlertDialogAction autoFocus onClick={() => window.location.reload()}>Reload</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
