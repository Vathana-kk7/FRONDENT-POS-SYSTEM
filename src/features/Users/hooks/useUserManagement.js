import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import UserService from "../services/UserService";

export function useGetAllUsers(params = {}) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => UserService.getAll(params),
    placeholderData: (previousData) => previousData,
    refetchOnWindowFocus: false,
  });
}

function useUserMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["users"] }),
        queryClient.invalidateQueries({ queryKey: ["roles"] }),
      ]);
    },
  });
}

export const useCreateUser = () => useUserMutation(UserService.create);
export const useUpdateUser = () => useUserMutation(UserService.update);
export const useDeleteUser = () => useUserMutation(UserService.remove);
export const useChangeUserRole = () => useUserMutation(UserService.changeRole);
export const useChangeUserStatus = () => useUserMutation(UserService.changeStatus);
export const useBulkUserAction = () => useUserMutation(UserService.bulkAction);
