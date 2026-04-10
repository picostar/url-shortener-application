import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useShortenUrl() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (longUrl: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.shortenUrl(longUrl);
    },
    onSuccess: () => {
      // Invalidate any cached URL resolutions since we have a new mapping
      queryClient.invalidateQueries({ queryKey: ['originalUrl'] });
      queryClient.invalidateQueries({ queryKey: ['allMappings'] });
    },
  });
}

export function useGetOriginalUrl(shortCode: string) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['originalUrl', shortCode],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      if (!shortCode.trim()) throw new Error('Short code is required');
      return actor.getOriginalUrl(shortCode);
    },
    enabled: !!actor && !isFetching && !!shortCode.trim(),
    retry: false, // Don't retry on 404s
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

export function useGetAllMappings() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['allMappings'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not initialized');
      const mappings = await actor.getAllMappings();
      // Convert bigint to number for easier handling in the UI
      return mappings.map(([shortCode, url, clickCount]) => [
        shortCode,
        url,
        Number(clickCount)
      ] as [string, string, number]);
    },
    enabled: !!actor && !isFetching,
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
  });
}
