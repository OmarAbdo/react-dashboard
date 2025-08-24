import { useMutation, type UseMutationOptions } from '@tanstack/react-query';

/**
 * @typedef {'create' | 'update' | 'delete'} LogAction
 * @typedef {string} LogEntity
 */

/**
 * @typedef {object} LogInfo
 * @property {LogAction} action - The type of action being performed.
 * @property {LogEntity} entity - The entity being acted upon.
 */

/**
 * A custom hook that wraps TanStack Query's useMutation to add logging.
 * @template TData - The type of the data returned by the mutation.
 * @template TError - The type of the error returned by the mutation.
 * @template TVariables - The type of the variables passed to the mutation function.
 * @template TContext - The type of the context returned by onMutate.
 * @param {UseMutationOptions<TData, TError, TVariables, TContext>} options - The options for the mutation.
 * @param {LogInfo} logInfo - Information about the action and entity for logging.
 * @returns The result of the useMutation hook.
 */
export const useLoggingMutation = <TData, TError, TVariables, TContext>(
  options: UseMutationOptions<TData, TError, TVariables, TContext>,
  logInfo: { action: 'create' | 'update' | 'delete'; entity: string }
) => {
  return useMutation({
    ...options,
    onSuccess: (data, variables, context) => {
      console.log(`SUCCESS: ${logInfo.action} ${logInfo.entity}`, { variables });
      options.onSuccess?.(data, variables, context);
    },
    onError: (error, variables, context) => {
      console.error(`ERROR: ${logInfo.action} ${logInfo.entity}`, { variables, error });
      options.onError?.(error, variables, context);
    },
  });
};
