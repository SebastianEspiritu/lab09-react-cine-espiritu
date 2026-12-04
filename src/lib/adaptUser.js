export function adaptUser(raw) {
  return {
    id: String(raw.id),
    username: raw.username,
    fullName: raw.full_name || raw.username,
    email: raw.email ?? '',
    isStaff: Boolean(raw.is_staff),
  }
}
