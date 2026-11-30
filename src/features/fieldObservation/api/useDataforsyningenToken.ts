import {queryOptions, useQuery} from '@tanstack/react-query';

import {apiClient} from '~/apiClient';
import {queryKeys} from '~/helpers/queryKeyFactoryHelper';

/**
 * Dataforsyningen's API key for the background maps (luftfoto, ortofoto). The API reads it from
 * AWS Secrets Manager (calypso/api/auth/dataforsyningen), so it can change without a release. The browser
 * sends it to Dataforsyningen itself, so it is not secret from users.
 */
const dataforsyningenTokenQueryOptions = queryOptions({
  queryKey: queryKeys.dataforsyningenToken(),
  queryFn: async () => {
    const {data} = await apiClient.get<{token: string}>('/field_observation/dataforsyningen-token');
    return data.token;
  },
  staleTime: 1000 * 60 * 60,
  gcTime: 1000 * 60 * 60 * 24 * 7,
});

/** The key, or null until it has loaded. */
export const useDataforsyningenToken = () =>
  useQuery(dataforsyningenTokenQueryOptions).data ?? null;
