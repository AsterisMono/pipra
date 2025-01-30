import { zodResolver } from '@hookform/resolvers/zod';
import { Label } from '@radix-ui/react-label';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~pipra/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormMessage } from '~pipra/components/ui/form';
import { Input } from '~pipra/components/ui/input';
import { LoadingButton } from '~pipra/components/ui/LoadingButton';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

const loginFormSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export function LoginDialog({ onLoggedIn }: { onLoggedIn: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);

  const setAccessToken = usePipraGlobalState(state => state.login);
  const [currentAccessToken] = useState(() => usePipraGlobalState.getState().accessToken);

  const utils = trpc.useUtils();
  const loginMutation = trpc.user.login.useMutation();

  const login = useCallback(
    async (userName: string, password: string) => {
      const { accessToken } = await loginMutation.mutateAsync({ userName, password });
      setAccessToken(accessToken);
    },
    [loginMutation, setAccessToken],
  );

  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  function onSubmit({ username, password }: z.infer<typeof loginFormSchema>) {
    login(username, password).then(() => {
      setOpen(false);
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogContent
        className="max-w-sm"
        onAnimationEnd={() => {
          if (!open) {
            setTimeout(() => {
              utils.invalidate();
              onLoggedIn();
            });
          }
        }}
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {t('loginDialog.title')}
          </DialogTitle>
          <DialogDescription>
            {currentAccessToken
              ? t('loginDialog.description.sessionExpired')
              : t('loginDialog.description.firstLogin')}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <Label htmlFor="username">
                    {t('loginDialog.formLabels.username')}
                  </Label>
                  <FormControl>
                    <Input {...field} required />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <Label htmlFor="password">
                    {t('loginDialog.formLabels.password')}
                  </Label>
                  <FormControl>
                    <Input type="password" {...field} required />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <LoadingButton isLoading={loginMutation.isPending} type="submit">
              {t('loginDialog.loginButton')}
            </LoadingButton>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
