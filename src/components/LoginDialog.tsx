import { zodResolver } from '@hookform/resolvers/zod';
import { Label } from '@radix-ui/react-label';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { LoadingButton } from '~pipra/components/LoadingButton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~pipra/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormMessage } from '~pipra/components/ui/form';
import { Input } from '~pipra/components/ui/input';
import { useLogin } from '~pipra/hooks/loginHooks';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

const loginFormSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const LoginDialog: React.FC = () => {
  const { t } = useTranslation();

  const accessToken = usePipraGlobalState(state => state.accessToken);
  const isAuthenticated = usePipraGlobalState(state => state.isAuthenticated);
  const { login, isLoggingIn } = useLogin();

  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });
  function onSubmit({ username, password }: z.infer<typeof loginFormSchema>) {
    login(username, password);
  }

  return (
    <Dialog open={!isAuthenticated}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {t('loginDialog.title')}
          </DialogTitle>
          <DialogDescription>
            {accessToken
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
            <LoadingButton isLoading={isLoggingIn} type="submit">
              {t('loginDialog.loginButton')}
            </LoadingButton>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
