import confirm, {type ConfirmServiceParams} from '@jetbrains/ring-ui-built/components/confirm-service/confirm-service';

export const confirmAction = (confirmOptions: ConfirmServiceParams): Promise<boolean> =>
  confirm({cancelIsDefault: true, ...confirmOptions}).then(
    () => true,
    () => false
  );
