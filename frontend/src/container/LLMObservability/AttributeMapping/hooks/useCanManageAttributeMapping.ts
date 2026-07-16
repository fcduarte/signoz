import { IsAdminPermission } from 'lib/authz/hooks/useAuthZ/legacy';
import { useAuthZ } from 'lib/authz/hooks/useAuthZ/useAuthZ';

// Stable array reference so useAuthZ's queries aren't rebuilt each render.
const ADMIN_PERMISSION = [IsAdminPermission];

// Whether the current user may create/edit/delete span-mapper groups and
// mappers. The write APIs (POST/PATCH/DELETE on /span_mapper_groups) are all
// Admin-only on the backend, so non-admins get a read-only view — every write
// control is hidden. Read APIs (list groups/mappers) and the Test tab stay
// available to all roles.
//
// Checks the AuthZ framework's admin permission directly rather than the
// deprecated user.role. `allowed` is false until the check resolves, so
// controls fail closed (stay hidden) while the permission is loading.
export function useCanManageAttributeMapping(): boolean {
	const { allowed } = useAuthZ(ADMIN_PERMISSION);
	return allowed;
}
