export function createUser({ id, username, email, salt, passwordHash, role = 'user' }) {
  return {
    id,
    username,
    email,
    sal: salt,
    password: passwordHash,
    role
  };
}
