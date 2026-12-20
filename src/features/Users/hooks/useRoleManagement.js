import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import RoleService from "../services/RoleService";

export function useGetAllRoles(params = {}) {
  return useQuery({
    queryKey: ["roles", params],
    queryFn: () => RoleService.getAll(params),
    placeholderData: (previousData) => previousData,
    refetchOnWindowFocus: false,
  });
}

export function useGetPermissions() {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: RoleService.getPermissions,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}

function useRoleMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["roles"] }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["permissions"] }),
      ]);
    },
  });
}

export const useCreateRole = () => useRoleMutation(RoleService.create);
export const useUpdateRole = () => useRoleMutation(RoleService.update);
export const useDeleteRole = () => useRoleMutation(RoleService.remove);
export const useSyncRolePermissions = () => useRoleMutation(RoleService.syncPermissions);
